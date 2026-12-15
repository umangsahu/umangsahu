"use client";

import { useRef, useState } from "react";

export default function TopicSearch({ topics }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = topics.filter(topic =>
    terms.every(term => topic.searchText.includes(term))
  );

  return (
    <>
      <button className="docs-search" type="button" onClick={() => dialog.current.showModal()}>
        <span className="search-icon" aria-hidden="true" /> Search topics
      </button>
      <dialog ref={dialog} className="search-dialog" aria-labelledby="search-label">
        <div className="search-dialog-header">
          <label id="search-label" htmlFor="topic-query">Search topics</label>
          <form method="dialog"><button type="submit">Close</button></form>
        </div>
        <input id="topic-query" type="search" placeholder="Try tokenization or caching" value={query} onChange={event => setQuery(event.target.value)} autoFocus />
        <p className="search-count" role="status">{results.length} {results.length === 1 ? "topic" : "topics"}</p>
        <ul>
          {results.map(topic => (
            <li key={topic.path}><a href={topic.path}><strong>{topic.title}</strong><span>{topic.category}</span></a></li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
