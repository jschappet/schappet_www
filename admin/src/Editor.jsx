import React, { useEffect, useRef, useState } from "react";
import {
  MDXEditor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  markdownShortcutPlugin,
  linkPlugin,
  codeBlockPlugin,
  codeMirrorPlugin,
  imagePlugin,
  toolbarPlugin,
  tablePlugin,
  linkDialogPlugin,
  UndoRedo,
  BoldItalicUnderlineToggles,
  BlockTypeSelect,
  CreateLink,
  InsertTable,
  ListsToggle,
  CodeToggle,
  Separator
} from "@mdxeditor/editor";

import "@mdxeditor/editor/style.css";

export default function Editor({ file, onSave, onCancel }) {
  const editorRef = useRef(null);
  const [content, setContent] = useState("");
  const [frontmatter, setFrontmatter] = useState({ title: "", description: "" });

  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

  async function handleGetDescriptionAI() {
  if (!content) {
    alert("No content loaded.");
    return;
  }
  setIsGeneratingDesc(true);

  try {
    const res = await fetch("/api/ai/description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content }),
    });

    const data = await res.json();
    console.log("AI response:", data);

    if (data?.output) {
      // Update the selected file with new AI content
      //setSelected({ ...content, content: data.output });
      console.log("Generated description:", data.output);
      setFrontmatter({ ...frontmatter, description: data.output });
    } else {
      alert("AI returned no result");
    }
  } catch (err) {
    console.error("Error running AI:", err);
    alert("Error running AI: " + err.message);
  } finally {
    setIsGeneratingDesc(false);
  }
}


  // Sync content and frontmatter when file changes
  useEffect(() => {
    console.log("Editor received file:", file);
    if (file) {
      setFrontmatter({
        title: file.data?.title || file.title || "",
        description: file.data?.description || file.description || "",
        date: file.data?.date || file.date || "",

      });
      setContent(file.content || "");
      if (editorRef.current) {
        // Imperatively update MDXEditor when file changes
        editorRef.current.setMarkdown(file.content || "");
      }
    } else {
      setFrontmatter({ title: "", description: "" });
      setContent("");
      if (editorRef.current) {
        editorRef.current.setMarkdown("");
      }
    }
  }, [file]);

  const handleSave = () => {
    if (!file) {
      console.warn("No file selected, cannot save.");
      return;
    }

    console.log("Saving file with content:", file);
    const updatedFile = {
      ...file,
      content,
      title: frontmatter.title,
      description: frontmatter.description,
      data: {
        ...file.data,
        title: frontmatter.title,
        description: frontmatter.description,
      },
    };
    onSave(updatedFile);
  };


  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-xl shadow-md h-full">
  {/* Frontmatter section */}
  <div className="flex flex-col gap-2">


    <label className="text-sm font-semibold">Title</label>
    <input
      type="text"
      className="p-2 border rounded-md"
      value={frontmatter.title}
      onChange={(e) =>
        setFrontmatter({ ...frontmatter, title: e.target.value })
      }
    />

      <div className="flex flex-col w-48">
    <label className="text-sm font-semibold">Date</label>
    <input
      type="date"
      className="p-2 border rounded-md"
      value={
        frontmatter.date
          ? frontmatter.date.slice(0, 10)
          : new Date().toISOString().slice(0, 10)
      }
      onChange={(e) =>
        setFrontmatter({ ...frontmatter, date: e.target.value })
      }
    />
  </div>


    <div className="flex items-start gap-2">
  <div className="flex flex-col flex-1">
    <label className="text-sm font-semibold mb-1">Description</label>
    <textarea
      className="p-2 border rounded-md w-full"
      rows={2}
      value={frontmatter.description}
      onChange={(e) =>
        setFrontmatter({ ...frontmatter, description: e.target.value })
      }
    />
  </div>

  <button
  onClick={handleGetDescriptionAI}
  disabled={isGeneratingDesc}
  className={`self-end  bg-green-600  hover:bg-green-700 px-4 py-2 rounded-md text-white transition ${
    isGeneratingDesc
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-green-600 hover:bg-green-700"
  }`}
>
  {isGeneratingDesc ? "Generating..." : "Auto Generate"}
</button>

</div>

  </div>

  {/* MDX Editor */}
  <div className="flex-1 bg-white rounded-md border overflow-y-auto">
  <div className="h-full">
    <MDXEditor
      ref={editorRef}
      markdown={content}
      onChange={setContent}
      className="prose max-w-none min-h-full"
      plugins={[
            headingsPlugin(),
            listsPlugin(),
            quotePlugin(),
            thematicBreakPlugin(),
            markdownShortcutPlugin(),
            linkPlugin(),
            codeBlockPlugin(),
            codeMirrorPlugin(),
            imagePlugin(),
            tablePlugin(),
            linkDialogPlugin(),
            toolbarPlugin({
              toolbarContents: () => (
                <>
                  <UndoRedo />
                  <Separator />
                  <BoldItalicUnderlineToggles />
                  <Separator />
                  <BlockTypeSelect />
                  <Separator />
                  <ListsToggle />
                  <CodeToggle />
                  <Separator />
                  <CreateLink />
                  <InsertTable />
                </>
              ),
            }),
          ]}
    />
  </div>
</div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-4">
        {file?.slug && (
  <a
    type="button"
    className="btn btn-primary"
    href={`http://localhost:8080/blog/${file.slug}`}
    target="_blank"
    rel="noopener noreferrer"
  >
    View Post
  </a>
)}

        <button
          onClick={onCancel}
          className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Save
        </button>
      </div>
  </div>

  );
}
