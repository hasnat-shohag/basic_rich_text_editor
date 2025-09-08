import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import EditorContent from "./models/EditorContent.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGO_URI =
	process.env.MONGO_URI || "mongodb://localhost:27017/richtexteditor";

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// MongoDB connection
mongoose
	.connect(MONGO_URI, {
		useNewUrlParser: true,
		useUnifiedTopology: true,
	})
	.then(() => console.log("✅ MongoDB connected successfully"))
	.catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes

// Health check
app.get("/", (req, res) => {
	res.json({ message: "Rich Text Editor API is running!" });
});

// Save editor content
app.post("/save", async (req, res) => {
	try {
		const { content, html, markdown, title } = req.body;

		if (!content || !html) {
			return res.status(400).json({ error: "Content and HTML are required" });
		}

		const editorContent = new EditorContent({
			content,
			html,
			markdown: markdown || html,
			title: title || "Untitled Document",
		});

		await editorContent.save();

		res.status(201).json({
			id: editorContent._id,
			message: "Content saved successfully",
		});
	} catch (err) {
		console.error("Save error:", err);
		res.status(500).json({ error: "Failed to save content" });
	}
});

// Load editor content by ID
app.get("/load/:id", async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: "Invalid document ID" });
		}

		const document = await EditorContent.findById(id);

		if (!document) {
			return res.status(404).json({ error: "Document not found" });
		}

		res.json(document);
	} catch (err) {
		console.error("Load error:", err);
		res.status(500).json({ error: "Failed to load content" });
	}
});

// Get all documents (optional - for listing)
app.get("/documents", async (req, res) => {
	try {
		const documents = await EditorContent.find({}, "title createdAt updatedAt")
			.sort({ updatedAt: -1 })
			.limit(50);

		res.json(documents);
	} catch (err) {
		console.error("List documents error:", err);
		res.status(500).json({ error: "Failed to fetch documents" });
	}
});

// Delete document
app.delete("/delete/:id", async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({ error: "Invalid document ID" });
		}

		const result = await EditorContent.findByIdAndDelete(id);

		if (!result) {
			return res.status(404).json({ error: "Document not found" });
		}

		res.json({ message: "Document deleted successfully" });
	} catch (err) {
		console.error("Delete error:", err);
		res.status(500).json({ error: "Failed to delete document" });
	}
});

// Error handling middleware
app.use((err, req, res, next) => {
	console.error(err.stack);
	res.status(500).json({ error: "Something went wrong!" });
});

// 404 handler
app.use("*", (req, res) => {
	res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
	console.log(`🚀 Server running on port ${PORT}`);
	console.log(`📝 API available at http://localhost:${PORT}`);
});
