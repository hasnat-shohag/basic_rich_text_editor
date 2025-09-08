import { useState } from "react";
import Toolbar from "./components/Toolbar";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import History from "@tiptap/extension-history";
import Placeholder from "@tiptap/extension-placeholder";
import axios from "axios";
import TurndownService from "turndown";
import "./App.css";

const API_URL = process.env.REACT_APP_URL;
console.log(API_URL, "API URL");

// Initialize markdown converter
const turndownService = new TurndownService({
	headingStyle: "atx",
	codeBlockStyle: "fenced",
});

function App() {
	const [currentDocId, setCurrentDocId] = useState("");
	const [loadId, setLoadId] = useState("");
	const [title, setTitle] = useState("Untitled Document");
	const [message, setMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				history: false,
			}),
			Underline,
			Strike,
			Link.configure({
				openOnClick: false,
				HTMLAttributes: {
					class: "editor-link",
				},
			}),
			Image.configure({
				HTMLAttributes: {
					class: "editor-image",
				},
			}),
			TextAlign.configure({
				types: ["heading", "paragraph"],
			}),
			History.configure({
				depth: 50,
			}),
			Placeholder.configure({
				placeholder: "Start writing your document...",
			}),
		],
		content: "<p>Welcome to the Rich Text Editor! Start writing...</p>",
		editorProps: {
			attributes: {
				class:
					"prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none",
			},
		},
	});

	const showMessage = (msg, isError = false) => {
		setMessage(msg);
		setTimeout(() => setMessage(""), 3000);
	};

	const saveContent = async () => {
		if (!editor) return;

		setIsLoading(true);
		try {
			const content = editor.getJSON();
			const html = editor.getHTML();
			const markdown = turndownService.turndown(html);

			const response = await axios.post(`${API_URL}/save`, {
				title,
				content,
				html,
				markdown,
			});

			setCurrentDocId(response.data.id);
			showMessage("Document saved successfully!");
		} catch (error) {
			console.error("Save error:", error);
			showMessage("Failed to save document", true);
		} finally {
			setIsLoading(false);
		}
	};

	const loadContent = async () => {
		if (!loadId.trim()) {
			showMessage("Please enter a document ID", true);
			return;
		}

		setIsLoading(true);
		try {
			const response = await axios.get(`${API_URL}/load/${loadId}`);
			const { content, title: docTitle } = response.data;

			editor?.commands.setContent(content);
			setTitle(docTitle);
			setCurrentDocId(loadId);
			showMessage("Document loaded successfully!");
		} catch (error) {
			console.error("Load error:", error);
			showMessage("Failed to load document", true);
		} finally {
			setIsLoading(false);
		}
	};

	const exportHTML = () => {
		if (!editor) return;

		const html = `<!DOCTYPE html>
<html>
<head>
    <title>${title}</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .editor-link { color: #0066cc; text-decoration: underline; }
        .editor-image { max-width: 100%; height: auto; }
    </style>
</head>
<body>
    <h1>${title}</h1>
    ${editor.getHTML()}
</body>
</html>`;

		const blob = new Blob([html], { type: "text/html" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.html`;
		a.click();
		URL.revokeObjectURL(url);
		showMessage("HTML exported successfully!");
	};

	const exportMarkdown = () => {
		if (!editor) return;

		const html = editor.getHTML();
		const markdown = `# ${title}\n\n${turndownService.turndown(html)}`;

		const blob = new Blob([markdown], { type: "text/markdown" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.md`;
		a.click();
		URL.revokeObjectURL(url);
		showMessage("Markdown exported successfully!");
	};

	const newDocument = () => {
		editor?.commands.setContent(
			"<p>Welcome to the Rich Text Editor! Start writing...</p>"
		);
		setTitle("Untitled Document");
		setCurrentDocId("");
		setLoadId("");
		showMessage("New document created");
	};

	return (
		<div className='app'>
			<header className='header'>
				<h1>📝 Rich Text Editor</h1>
				<div className='document-info'>
					<input
						type='text'
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						className='title-input'
						placeholder='Document title'
					/>
					{currentDocId && <span className='doc-id'>ID: {currentDocId}</span>}
				</div>
			</header>

			<main className='main-content'>
				<Toolbar editor={editor} />

				<div className='editor-container'>
					<EditorContent editor={editor} className='editor' />
				</div>

				<div className='actions'>
					<div className='action-group'>
						<button onClick={newDocument} className='btn btn-secondary'>
							📄 New
						</button>
						<button
							onClick={saveContent}
							className='btn btn-primary'
							disabled={isLoading}
						>
							💾 {isLoading ? "Saving..." : "Save"}
						</button>
					</div>

					<div className='action-group'>
						<input
							type='text'
							value={loadId}
							onChange={(e) => setLoadId(e.target.value)}
							placeholder='Enter Document ID to load'
							className='load-input'
						/>
						<button
							onClick={loadContent}
							className='btn btn-secondary'
							disabled={isLoading}
						>
							📂 {isLoading ? "Loading..." : "Load"}
						</button>
					</div>

					<div className='action-group'>
						<button onClick={exportHTML} className='btn btn-export'>
							📄 Export HTML
						</button>
						<button onClick={exportMarkdown} className='btn btn-export'>
							📝 Export Markdown
						</button>
					</div>
				</div>

				{message && (
					<div
						className={`message ${
							message.includes("Failed") ? "error" : "success"
						}`}
					>
						{message}
					</div>
				)}
			</main>
		</div>
	);
}

export default App;
