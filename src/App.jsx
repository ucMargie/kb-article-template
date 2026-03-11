import { useState } from "react";

const initialVersionHistory = [
  { version: "1.0", date: "2026-03-11", author: "You", status: "Draft", note: "Initial draft" }
];

const statusColor = {
  Draft: "bg-yellow-100 text-yellow-800",
  "Pending Review": "bg-blue-100 text-blue-800",
  Approved: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  "Changes Requested": "bg-orange-100 text-orange-800",
  Published: "bg-purple-100 text-purple-800"
};

export default function App() {
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [facts, setFacts] = useState([""]);
  const [steps, setSteps] = useState([""]);
  const [notes, setNotes] = useState("");

  // Meta
  const defaultTypes = ["How-to", "FAQ", "Troubleshooting", "Reference", "Release Note"];
  const [articleTypes, setArticleTypes] = useState(defaultTypes);
  const [selectedType, setSelectedType] = useState("");
  const [newTypeInput, setNewTypeInput] = useState("");
  const [showNewTypeInput, setShowNewTypeInput] = useState(false);
  const [audience, setAudience] = useState("External");
  const [owner, setOwner] = useState("");
  const [product, setProduct] = useState("");

  // Review/Approval
  const [reviewStatus, setReviewStatus] = useState("Pending Review");
  const [reviewer, setReviewer] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLog, setReviewLog] = useState([]);

  // Version History
  const [versionHistory, setVersionHistory] = useState(initialVersionHistory);
  const [versionNote, setVersionNote] = useState("");

  const addFact = () => setFacts([...facts, ""]);
  const updateFact = (i, v) => { const a = [...facts]; a[i] = v; setFacts(a); };
  const removeFact = (i) => setFacts(facts.filter((_, idx) => idx !== i));

  const addStep = () => setSteps([...steps, ""]);
  const updateStep = (i, v) => { const a = [...steps]; a[i] = v; setSteps(a); };
  const removeStep = (i) => setSteps(steps.filter((_, idx) => idx !== i));

  const addNewType = () => {
    const t = newTypeInput.trim();
    if (t && !articleTypes.includes(t)) {
      setArticleTypes([...articleTypes, t]);
      setSelectedType(t);
    }
    setNewTypeInput("");
    setShowNewTypeInput(false);
  };

  const submitReview = (action) => {
    const entry = {
      action,
      reviewer: reviewer || "Anonymous",
      comment: reviewComment,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setReviewLog([entry, ...reviewLog]);
    setReviewStatus(
      action === "Approve" ? "Approved" :
      action === "Reject" ? "Rejected" : "Changes Requested"
    );
    setReviewComment("");

    if (action === "Approve") {
      const lastVer = parseFloat(versionHistory[versionHistory.length - 1]?.version || "1.0");
      const newVer = (lastVer + 0.1).toFixed(1);
      setVersionHistory([...versionHistory, {
        version: newVer,
        date: new Date().toLocaleDateString(),
        author: reviewer || "Reviewer",
        status: "Approved",
        note: reviewComment || "Approved"
      }]);
    }
  };

  const saveVersion = () => {
    const last = versionHistory[versionHistory.length - 1];
    const newVer = (parseFloat(last?.version || "1.0") + 0.1).toFixed(1);
    setVersionHistory([...versionHistory, {
      version: newVer,
      date: new Date().toLocaleDateString(),
      author: owner || "Author",
      status: "Draft",
      note: versionNote || "Updated"
    }]);
    setVersionNote("");
  };

  return (
    <div className="max-w-3xl mx-auto p-6 font-sans text-gray-800 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">KB Article Template</h1>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor[reviewStatus] || "bg-gray-100 text-gray-600"}`}>
          {reviewStatus}
        </span>
      </div>

      {/* Article Meta */}
      <section className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Article Meta</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Article Type</label>
            <div className="flex gap-2 items-center flex-wrap">
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white flex-1"
                value={selectedType}
                onChange={e => setSelectedType(e.target.value)}
              >
                <option value="">Select type...</option>
                {articleTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {!showNewTypeInput && (
                <button
                  onClick={() => setShowNewTypeInput(true)}
                  className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                >+ Add type</button>
              )}
            </div>
            {showNewTypeInput && (
              <div className="flex gap-2 mt-2">
                <input
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
                  placeholder="New type name..."
                  value={newTypeInput}
                  onChange={e => setNewTypeInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addNewType()}
                />
                <button onClick={addNewType} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg">Add</button>
                <button onClick={() => { setShowNewTypeInput(false); setNewTypeInput(""); }} className="text-xs text-gray-500 hover:underline">Cancel</button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Audience</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white w-full"
              value={audience}
              onChange={e => setAudience(e.target.value)}
            >
              <option>External</option>
              <option>Internal</option>
              <option>Partners</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Owner / Author</label>
            <input
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
              placeholder="e.g. Support Team"
              value={owner}
              onChange={e => setOwner(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Product / Area</label>
            <input
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full"
              placeholder="e.g. Usercentrics CMP"
              value={product}
              onChange={e => setProduct(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Title */}
      <section className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Article Title</label>
        <input
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="e.g. How to configure TCF v2.3 on Mobile"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
      </section>

      {/* Summary */}
      <section className="space-y-2">
        <div>
          <label className="block text-sm font-semibold text-gray-700">Summary</label>
          <p className="text-xs text-gray-400 mt-0.5">One to two sentences. What does this article explain and who is it for?</p>
        </div>
        <textarea
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
          rows={3}
          placeholder="This article explains how to..."
          value={summary}
          onChange={e => setSummary(e.target.value)}
        />
      </section>

      {/* Key Facts */}
      <section className="space-y-2">
        <div>
          <label className="block text-sm font-semibold text-gray-700">Key Facts</label>
          <p className="text-xs text-gray-400 mt-0.5">Short, standalone facts a reader needs to know before or after reading.</p>
        </div>
        <div className="space-y-2">
          {facts.map((f, i) => (
            <div key={i} className="flex gap-2 items-center">
              <span className="text-gray-400 text-sm w-5 text-right">{i + 1}.</span>
              <input
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Fact..."
                value={f}
                onChange={e => updateFact(i, e.target.value)}
              />
              {facts.length > 1 && (
                <button onClick={() => removeFact(i)} className="text-gray-300 hover:text-red-400 text-lg leading-none">×</button>
              )}
            </div>
          ))}
          <button onClick={addFact} className="text-xs text-blue-600 hover:underline">+ Add fact</button>
        </div>
      </section>

      {/* Steps */}
      <section className="space-y-2">
        <div>
          <label className="block text-sm font-semibold text-gray-700">Steps / Instructions</label>
          <p className="text-xs text-gray-400 mt-0.5">Each step should describe one clear action.</p>
        </div>
        <div className="space-y-2">
          {steps.map((s, i) => (
            <div key={i} className="flex gap-2 items-start">
              <span className="text-gray-400 text-sm w-5 text-right mt-2">{i + 1}.</span>
              <textarea
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                rows={2}
                placeholder={`Step ${i + 1}...`}
                value={s}
                onChange={e => updateStep(i, e.target.value)}
              />
              {steps.length > 1 && (
                <button onClick={() => removeStep(i)} className="text-gray-300 hover:text-red-400 text-lg leading-none mt-1.5">×</button>
              )}
            </div>
          ))}
          <button onClick={addStep} className="text-xs text-blue-600 hover:underline">+ Add step</button>
        </div>
      </section>

      {/* Notes */}
      <section className="space-y-2">
        <label className="block text-sm font-semibold text-gray-700">Additional Notes</label>
        <textarea
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
          rows={3}
          placeholder="Caveats, related articles, edge cases..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
        />
      </section>

      {/* Review / Approval */}
      <section className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Review & Approval</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Reviewer Name</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Reviewer's name..."
              value={reviewer}
              onChange={e => setReviewer(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Current Status</label>
            <span className={`inline-block text-xs font-semibold px-3 py-1.5 rounded-full ${statusColor[reviewStatus] || "bg-gray-100"}`}>
              {reviewStatus}
            </span>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Comment</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none"
            rows={2}
            placeholder="Add a review comment..."
            value={reviewComment}
            onChange={e => setReviewComment(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <button onClick={() => submitReview("Approve")} className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700">✓ Approve</button>
          <button onClick={() => submitReview("Request Changes")} className="bg-orange-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-orange-600">↩ Request Changes</button>
          <button onClick={() => submitReview("Reject")} className="bg-red-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-600">✗ Reject</button>
        </div>

        {reviewLog.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-blue-200">
            <p className="text-xs font-semibold text-gray-500 uppercase">Review Log</p>
            {reviewLog.map((r, i) => (
              <div key={i} className="text-xs bg-white border border-gray-200 rounded-lg px-3 py-2">
                <span className={`font-semibold ${r.action === "Approve" ? "text-green-600" : r.action === "Reject" ? "text-red-600" : "text-orange-600"}`}>{r.action}</span>
                {" "}by <span className="font-medium">{r.reviewer}</span> on {r.date} at {r.time}
                {r.comment && <p className="text-gray-500 mt-0.5">"{r.comment}"</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Version History */}
      <section className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Version History</h2>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th className="pb-2 pr-4">Ver.</th>
              <th className="pb-2 pr-4">Date</th>
              <th className="pb-2 pr-4">Author</th>
              <th className="pb-2 pr-4">Status</th>
              <th className="pb-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {versionHistory.map((v, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-0">
                <td className="py-1.5 pr-4 font-mono font-semibold text-gray-700">{v.version}</td>
                <td className="py-1.5 pr-4 text-gray-500">{v.date}</td>
                <td className="py-1.5 pr-4">{v.author}</td>
                <td className="py-1.5 pr-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[v.status] || "bg-gray-100 text-gray-600"}`}>{v.status}</span>
                </td>
                <td className="py-1.5 text-gray-500">{v.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex gap-2 items-center pt-1">
          <input
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
            placeholder="Version note (e.g. Updated screenshots)..."
            value={versionNote}
            onChange={e => setVersionNote(e.target.value)}
          />
          <button onClick={saveVersion} className="bg-gray-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 whitespace-nowrap">+ Save Version</button>
        </div>
      </section>
    </div>
  );
}
