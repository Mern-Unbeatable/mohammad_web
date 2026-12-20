/** Facebook-style reactions — `id` is the stable backend value (never store emoji). */
export const reactions = [
  { id: "like", emoji: "👍", label: "Like", color: "text-primary", bg: "bg-secondary hover:bg-secondary" },
  { id: "love", emoji: "❤️", label: "Love", color: "text-[#E0245E]", bg: "bg-[#FDECEF] hover:bg-[#FDECEF]" },
  { id: "haha", emoji: "😆", label: "Haha", color: "text-[#F7B928]", bg: "bg-[#FFF8E8] hover:bg-[#FFF8E8]" },
  { id: "wow", emoji: "😮", label: "Wow", color: "text-[#F7B928]", bg: "bg-[#FFF8E8] hover:bg-[#FFF8E8]" },
  { id: "sad", emoji: "😢", label: "Sad", color: "text-[#F7B928]", bg: "bg-[#FFF8E8] hover:bg-[#FFF8E8]" },
  { id: "angry", emoji: "😡", label: "Angry", color: "text-[#E9710F]", bg: "bg-[#FFF1E6] hover:bg-[#FFF1E6]" },
];

export const REACTION_IDS = reactions.map((r) => r.id);

export const getReaction = (id) =>
  reactions.find((r) => r.id === String(id || "").toLowerCase());
