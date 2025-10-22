import React, { useEffect, useState } from "react";
import axios from "axios";
import Editor from "./Editor";
import "./index.css";
import { MDXEditor } from '@mdxeditor/editor'
import '@mdxeditor/editor/style.css'

export default function App() {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editorText, setEditorText] = useState('');
  const [isRunningAI, setIsRunningAI] = useState(false);

    async function archiveFile() {
      if (!selected) return;

      const confirmed = window.confirm(
        `Are you sure you want to archive "${selected.slug}"?`
      );
      if (!confirmed) return;

      const res = await fetch(`/api/archive/${selected.slug}`, {
        method: "POST",
      });
      const data = await res.json();

      if (data.ok) {
        // Remove from the file list
        setFiles(files.filter((f) => f !== selected.slug));
        setSelected(null);
        //alert("File archived!");
      } else {
        alert("Failed to archive: " + data.error);
      }
    }


  useEffect(() => {
    axios.get("/api/files").then((r) => setFiles(r.data));
  }, []);

async function handleRunAI() {
  if (!selected?.content) {
    alert("No content loaded.");
    return;
  }

  try {
    const res = await fetch("/api/ai/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: selected.content }),
    });

    const data = await res.json();
    console.log("AI response:", data);

    if (data?.output) {
      // Update the selected file with new AI content
      setSelected({ ...selected, content: data.output });
    } else {
      alert("AI returned no result");
    }
  } catch (err) {
    console.error("Error running AI:", err);
    alert("Error running AI: " + err.message);
  }
}




  async function createNewFile() {
    const title = prompt('Enter title:')
    if (!title) return
    const res = await fetch('/api/new', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    })
    const data = await res.json()

    if (data.ok) {
      setFiles([...files, data.slug]); // add to file list
      setSelected({ slug: data.slug }); // select new file
    }

  }

  const handleSave = async (updatedFile) => {
  if (!updatedFile || !updatedFile.slug) {
    console.warn("No file to save");
    return;
  }

  try {
    const res = await fetch(`/api/file/${updatedFile.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: updatedFile.content,
        data: updatedFile.data
      }),
    });

    const result = await res.json();
    if (result.success) {
      console.log("File saved successfully");
      // Update the selected file state with latest content
      setSelected(updatedFile);
    } else {
      alert("Failed to save file");
    }
  } catch (err) {
    console.error("Error saving file:", err);
  }
};


  return (
    <div className="flex h-screen ">
      <aside className="w-1/4 bg-gray-50 border-r flex flex-col">
  <div className="flex-1 overflow-auto p-4">
    <h2 className="text-lg font-semibold mb-2">Files</h2>
    <button
      onClick={createNewFile}
      className="mb-4 px-3 py-1 bg-green-600 text-white rounded"
    >
      + New
    </button>

    <ul className="space-y-1">
          {files.map((slug) => (
            <li key={slug}>
              <button
                className={`text-left flex-1 px-2 py-1 rounded hover:bg-gray-200 ${
          selected?.slug === slug ? "bg-gray-200" : ""
        }`} onClick={async () => {
  console.log("Fetching file:", slug);
  const res = await fetch(`/api/file/${slug}`);
  const data = await res.json();
  console.log("Loaded file data:", data);
  setSelected({ slug, ...data });
}}


              >
                {slug}
              </button>

               <button
        className="ml-2 px-2 py-1 text-white bg-red-600 rounded hover:bg-red-700 text-sm"
        onClick={async (e) => {
          e.stopPropagation(); // prevent selecting the file
          const confirmed = window.confirm(
            `Are you sure you want to archive "${slug}"?`
          );
          if (!confirmed) return;

          const res = await fetch(`/api/archive/${slug}`, { method: "POST" });
          const data = await res.json();

          if (data.ok) {
            setFiles(files.filter((f) => f !== slug));
            if (selected?.slug === slug) setSelected(null);
            alert("File archived!");
          } else {
            alert("Failed to archive: " + data.error);
          }
        }}
      >
        🗑️
      </button>
            </li>
          ))}
        </ul>
  </div>

  {/* new bottom button bar */}
  <div className="border-t p-4 flex flex-col gap-2 bg-gray-100">
    <button
  onClick={handleRunAI}
  disabled={isRunningAI}
  className={`px-4 py-2 rounded-md text-white transition ${
    isRunningAI
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-blue-600 hover:bg-blue-700"
  }`}
>
  {isRunningAI ? "Running..." : "Run AI"}
</button>


    <button
      onClick={async () => {
        const confirmed = window.confirm("Deploy changes?");
        if (!confirmed) return;

        const res = await fetch("/api/deploy", { method: "POST" });
        const data = await res.json();
        if (data.ok) alert("✅ Deployed successfully!");
        else alert("❌ Deploy failed: " + data.error);
      }}
      className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
    >
      🚀 Deploy
    </button>

    <button
      onClick={async () => {
        const confirmed = window.confirm("Send notifications now?");
        if (!confirmed) return;

        const res = await fetch("/api/notify", { method: "POST" });
        const data = await res.json();
        if (data.ok) alert("📢 Notifications sent!");
        else alert("⚠️ Failed to send: " + data.error);
      }}
      className="px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
    >
      🔔 Send Notifications
    </button>
  </div>
</aside>


      <main className="flex-1 bg-white">

{selected ? (
  !selected.content ? (
    <div className="p-4 text-gray-500">Loading...</div>
  ) : (
    <Editor file={selected} onSave={handleSave} onCancel={() => setSelected(null)} />
  )
) : (
  <div className="p-4 text-gray-500">Select a file to edit</div>
)}

      </main>
    </div>
  );
}
