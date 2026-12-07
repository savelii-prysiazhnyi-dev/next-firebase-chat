export function generateAvatarUrl(seed?: string): string {
  const value = seed || Math.random().toString(36).slice(2, 10);
  return `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(value)}&backgroundColor=e5ece9,f3efe6,dce6ea`;
}
