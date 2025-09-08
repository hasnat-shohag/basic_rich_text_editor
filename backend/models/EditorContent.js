import mongoose from "mongoose";

const EditorContentSchema = new mongoose.Schema(
	{
		title: {
			type: String,
			required: true,
			default: "Untitled Document",
			maxlength: 200,
		},
		content: {
			type: Object,
			required: true, // TipTap JSON format
		},
		html: {
			type: String,
			required: true, // Generated HTML
		},
		markdown: {
			type: String,
			required: true, // Generated or converted Markdown
		},
	},
	{
		timestamps: true, // Adds createdAt and updatedAt fields
	}
);

// Add index for better query performance
EditorContentSchema.index({ createdAt: -1 });
EditorContentSchema.index({ updatedAt: -1 });

export default mongoose.model("EditorContent", EditorContentSchema);
