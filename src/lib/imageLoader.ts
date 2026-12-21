// Static hosting has no image server: serve the prepared file as it is, under the site's base path.
export default function loader({ src }: { src: string }) {
  return `${process.env.NEXT_PUBLIC_BASE ?? ""}${src}`;
}
