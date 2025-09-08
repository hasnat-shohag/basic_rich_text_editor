import { useCallback } from "react";

function Toolbar({ editor }) {
	const addImage = useCallback(() => {
		if (!editor) return;
		const url = prompt("Enter image URL:");
		if (url) {
			editor.chain().focus().setImage({ src: url }).run();
		}
	}, [editor]);

	const addLink = useCallback(() => {
		if (!editor) return;
		const previousUrl = editor.getAttributes("link").href;
		const url = prompt("Enter link URL:", previousUrl);

		if (url === null) return;

		if (url === "") {
			editor.chain().focus().extendMarkRange("link").unsetLink().run();
			return;
		}

		editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
	}, [editor]);

	if (!editor) return null;

	return (
		<div className='toolbar'>
			<div className='toolbar-group'>
				<button
					onClick={() => editor.chain().focus().toggleBold().run()}
					className={editor.isActive("bold") ? "active" : ""}
					title='Bold'
				>
					<strong>B</strong>
				</button>
				<button
					onClick={() => editor.chain().focus().toggleItalic().run()}
					className={editor.isActive("italic") ? "active" : ""}
					title='Italic'
				>
					<em>I</em>
				</button>
				<button
					onClick={() => editor.chain().focus().toggleUnderline().run()}
					className={editor.isActive("underline") ? "active" : ""}
					title='Underline'
				>
					<u>U</u>
				</button>
				<button
					onClick={() => editor.chain().focus().toggleStrike().run()}
					className={editor.isActive("strike") ? "active" : ""}
					title='Strikethrough'
				>
					<s>S</s>
				</button>
			</div>

			<div className='toolbar-group'>
				<button
					onClick={() => editor.chain().focus().setTextAlign("left").run()}
					className={editor.isActive({ textAlign: "left" }) ? "active" : ""}
					title='Align Left'
				>
					⇤
				</button>
				<button
					onClick={() => editor.chain().focus().setTextAlign("center").run()}
					className={editor.isActive({ textAlign: "center" }) ? "active" : ""}
					title='Align Center'
				>
					≡
				</button>
				<button
					onClick={() => editor.chain().focus().setTextAlign("right").run()}
					className={editor.isActive({ textAlign: "right" }) ? "active" : ""}
					title='Align Right'
				>
					⇥
				</button>
				<button
					onClick={() => editor.chain().focus().setTextAlign("justify").run()}
					className={editor.isActive({ textAlign: "justify" }) ? "active" : ""}
					title='Justify'
				>
					⊞
				</button>
			</div>

			<div className='toolbar-group'>
				<button
					onClick={() => editor.chain().focus().toggleBulletList().run()}
					className={editor.isActive("bulletList") ? "active" : ""}
					title='Bullet List'
				>
					• List
				</button>
				<button
					onClick={() => editor.chain().focus().toggleOrderedList().run()}
					className={editor.isActive("orderedList") ? "active" : ""}
					title='Numbered List'
				>
					1. List
				</button>
			</div>

			<div className='toolbar-group'>
				<button onClick={addLink} title='Add Link'>
					🔗 Link
				</button>
				<button onClick={addImage} title='Add Image'>
					🖼️ Image
				</button>
			</div>

			<div className='toolbar-group'>
				<button
					onClick={() => editor.chain().focus().undo().run()}
					disabled={!editor.can().undo()}
					title='Undo'
				>
					↶ Undo
				</button>
				<button
					onClick={() => editor.chain().focus().redo().run()}
					disabled={!editor.can().redo()}
					title='Redo'
				>
					↷ Redo
				</button>
			</div>
		</div>
	);
}

export default Toolbar;
