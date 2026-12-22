import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "העמוד לא נמצא · Adida" };

export default function NotFound() {
  return (
    <main id="main" className="nf4">
      <h1 className="big"><span>המתנה הזאת</span> התחבאה.</h1>
      <p>אולי היא מחכה באחד החדרים?</p>
      <Link className="btn" href="/">לחזור לקופסה</Link>
    </main>
  );
}
