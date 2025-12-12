import type { Route } from "./+types/home";
import { useState, useEffect } from "react";
import { MicroAnswer } from "../zeffo-api/MicroAnswer";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Articles" },
    { name: "description", content: "Store and manage your articles" },
  ];
}

interface Article {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Load articles from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("articles");
    if (stored) {
      setArticles(JSON.parse(stored));
    }
  }, []);

  // Save articles to localStorage whenever articles change
  useEffect(() => {
    localStorage.setItem("articles", JSON.stringify(articles));
  }, [articles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && content.trim()) {
      const newArticle: Article = {
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      setArticles([newArticle, ...articles]);
      setTitle("");
      setContent("");
    }
  };

  const handleDelete = (id: string) => {
    setArticles(articles.filter((article) => article.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
          Articles
        </h1>


        <MicroAnswer intentId="60" />

      </div>
    </div>
  );
}
