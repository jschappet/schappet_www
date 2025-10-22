import React, { useEffect, useState } from "react";

export default function FileList({ onSelectFile, selectedSlug }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch list of existing folders/files
  useEffect(() => {
    async function fetchFiles() {
      try {
        const res = await fetch("/api/files");
        const data = await res.json();
        setFiles(data);
      } catch (err) {
        console.error("Failed to fetch files:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchFiles();
  }, []);

  if (loading) return <p>Loading files…</p>;
  if (!files.length) return <p>No files found.</p>;

  return (
    <div className="border p-2 rounded w-48 h-full overflow-y-auto">
      <h2 className="font-bold mb-2">Files</h2>
      <ul className="flex flex-col gap-1">
        {files.map((slug) => (
          <li key={slug}>
            <button
              onClick={() => onSelectFile(slug)}
              className={`w-full text-left px-2 py-1 rounded ${
                slug === selectedSlug ? "bg-blue-500 text-white" : "hover:bg-gray-200"
              }`}
            >
              {slug}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
