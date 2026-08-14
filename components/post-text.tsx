import Link from "next/link";

export function PostText({ text }: { text: string }) {
  const tokens = text.split(/((?:https?:\/\/[^\s]+)|(?:[@#][\p{L}\p{N}_]+))/gu);
  return <>{tokens.map((token, index) => {
    if (token.startsWith("@")) return <Link key={index} href={`/${token.slice(1)}`}>{token}</Link>;
    if (token.startsWith("#")) return <Link key={index} href={`/search?q=${encodeURIComponent(token)}`}>{token}</Link>;
    if (/^https?:\/\//.test(token)) return <a key={index} href={token} target="_blank" rel="noreferrer">{token.replace(/^https?:\/\//, "")}</a>;
    return <span key={index}>{token}</span>;
  })}</>;
}
