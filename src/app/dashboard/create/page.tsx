"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Image as ImageIcon,
  Video,
  Layers,
  Sparkles,
  Calendar,
  Hash,
  Smile,
  Link as LinkIcon,
  AtSign,
  Loader2,
  Check,
  Wand2,
  Clock,
  Send,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORMS } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import type { PlatformId } from "@/lib/platforms";

const aiTones = ["Professional", "Casual", "Playful", "Bold", "Inspirational"];

export default function CreatePostPage() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<PlatformId>>(
    new Set()
  );
  const [mediaType, setMediaType] = useState<"none" | "image" | "video" | "carousel">("none");
  const [mediaNames, setMediaNames] = useState<string[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [scheduleMode, setScheduleMode] = useState<"now" | "later">("now");
  const [scheduledAt, setScheduledAt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedTone, setSelectedTone] = useState<string | null>(null);

  const togglePlatform = (id: PlatformId) => {
    setSelectedPlatforms((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingMedia(true);
    setMediaNames(files.map((file) => file.name));
    if (files.length > 1) setMediaType("carousel");
    else if (files[0].type.startsWith("video")) setMediaType("video");
    else setMediaType("image");

    const uploadedUrls: string[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "Post uploads");
      const response = await fetch("/api/media", { method: "POST", body: form });
      const data = await response.json();
      if (response.ok && data.media?.url) uploadedUrls.push(data.media.url);
    }
    setMediaUrls(uploadedUrls);
    setUploadingMedia(false);
  };

  const addTag = () => {
    const tag = tagInput.trim().replace(/^#/, "");
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setTagInput("");
  };

  const handleAiCaption = async () => {
    if (!caption.trim()) return;
    setAiLoading(true);
    // Simulate AI processing
    await new Promise((r) => setTimeout(r, 1200));
    const platformList = Array.from(selectedPlatforms);
    const improved = `${caption}\n\n${platformList
      .map((p) => {
        const platform = PLATFORMS.find((pl) => pl.id === p);
        return `#${platform?.name.replace(/\s|\(|\)/g, "")}`;
      })
      .join(" ")} 🚀 #content #socialmedia`;
    setCaption(improved);
    setAiLoading(false);
  };

  const handleSave = async (status: "draft" | "scheduled" | "published") => {
    if (!caption.trim()) return;
    if (selectedPlatforms.size === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption,
          platforms: Array.from(selectedPlatforms),
          mediaUrls: [],
          mediaType,
          scheduledAt:
            status === "scheduled" && scheduledAt ? scheduledAt : null,
          tags,
          status,
        }),
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const totalChars = caption.length;
  const minLimit = selectedPlatforms.size
    ? Math.min(
        ...Array.from(selectedPlatforms).map((p) => {
          const platform = PLATFORMS.find((pl) => pl.id === p);
          return platform?.charLimit ?? 280;
        })
      )
    : null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Create Post</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Compose once, publish everywhere. AI optimizes your caption for each platform.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: composer */}
        <div className="space-y-6">
          {/* Media upload */}
          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-semibold text-ink">Media</h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "image", label: "Image", icon: ImageIcon },
                  { id: "video", label: "Video", icon: Video },
                  { id: "carousel", label: "Carousel", icon: Layers },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setMediaType(opt.id as typeof mediaType);
                      setMediaNames([]);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                      mediaType === opt.id
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-soft hover:bg-gray-50"
                    )}
                  >
                    <opt.icon className="h-3.5 w-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label
              className={cn(
                "mt-4 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:p-8",
                mediaType === "none"
                  ? "border-gray-200 hover:border-brand-400 hover:bg-brand-50/30"
                  : "border-brand-300 bg-brand-50/30"
              )}
            >
              <input
                type="file"
                multiple={mediaType === "carousel"}
                accept={mediaType === "video" ? "video/*" : "image/*"}
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-ink">
                {mediaNames.length > 0
                  ? `${mediaNames.length} file(s) selected`
                  : `Drop ${mediaType} here or click to upload`}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                PNG, JPG, and MP4 supported
              </p>
            </label>

            {mediaNames.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {mediaNames.map((name, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs"
                  >
                    <ImageIcon className="h-3 w-3 text-gray-400" />
                    {name}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Caption editor */}
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">Caption</h2>
              <span
                className={cn(
                  "text-xs",
                  minLimit !== null && totalChars > minLimit ? "text-red-500" : "text-ink-soft"
                )}
              >
                {totalChars} / {minLimit ?? "—"}
              </span>
            </div>

            <div className="mt-3 flex gap-1 border-b border-gray-100 pb-2">
              {[
                { icon: Smile, label: "Emoji" },
                { icon: AtSign, label: "Mention" },
                { icon: Hash, label: "Hashtag" },
                { icon: LinkIcon, label: "Link" },
              ].map((tool) => (
                <button
                  key={tool.label}
                  className="grid h-8 w-8 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-ink"
                  title={tool.label}
                >
                  <tool.icon className="h-4 w-4" />
                </button>
              ))}
              <div className="ml-auto pl-1">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleAiCaption}
                  disabled={aiLoading || !caption.trim()}
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  AI Caption
                </Button>
              </div>
            </div>

            <Textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something amazing..."
              className="mt-3 min-h-[160px] resize-none border-0 p-0 shadow-none focus-visible:ring-0"
            />

            {/* AI tone selector */}
            <div className="mt-4 border-t border-gray-100 pt-4">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-soft">
                <Wand2 className="h-3.5 w-3.5" />
                AI Tone
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {aiTones.map((tone) => (
                  <button
                    key={tone}
                    onClick={() =>
                      setSelectedTone(selectedTone === tone ? null : tone)
                    }
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      selectedTone === tone
                        ? "bg-brand-500 text-white"
                        : "bg-gray-50 text-ink-soft hover:bg-gray-100"
                    )}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="mt-4 border-t border-gray-100 pt-4">
              <Label>Tags</Label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Add a tag and press Enter"
                  className="h-9 flex-1 rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
                <Button size="sm" variant="secondary" onClick={addTag}>
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="brand" className="gap-1">
                      #{tag}
                      <button
                        onClick={() => setTags(tags.filter((t) => t !== tag))}
                        className="ml-1 text-brand-700/60 hover:text-brand-700"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right: platform selection & schedule */}
        <div className="space-y-6">
          <Card className="p-4 sm:p-5">
            <h2 className="text-base font-semibold text-ink">Platforms</h2>
            <p className="text-xs text-ink-soft">Select where to publish</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {PLATFORMS.map((platform) => {
                const selected = selectedPlatforms.has(platform.id);
                return (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      "flex min-h-16 items-center gap-2 rounded-xl border p-2.5 text-left transition-all sm:p-3",
                      selected
                        ? "border-brand-500 bg-brand-50/50 shadow-soft"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                      style={{
                        backgroundColor: platform.bgColor,
                        color: platform.color,
                      }}
                    >
                      <PlatformIcon platform={platform.id} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-ink">
                        {platform.name}
                      </div>
                      <div className="text-[10px] text-ink-soft">
                        {platform.charLimit.toLocaleString()} chars
                      </div>
                    </div>
                    {selected && (
                      <Check className="h-4 w-4 shrink-0 text-brand-500" />
                    )}
                  </button>
                );
              })}
            </div>
            {selectedPlatforms.size === 0 && (
              <p className="mt-3 text-xs text-amber-600">
                Select at least one platform to continue.
              </p>
            )}
          </Card>

          {/* Schedule */}
          <Card className="p-4 sm:p-5">
            <h2 className="text-base font-semibold text-ink">Schedule</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => setScheduleMode("now")}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border p-3 transition-all",
                  scheduleMode === "now"
                    ? "border-brand-500 bg-brand-50/50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <Send className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-ink">Publish Now</span>
              </button>
              <button
                onClick={() => setScheduleMode("later")}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border p-3 transition-all",
                  scheduleMode === "later"
                    ? "border-brand-500 bg-brand-50/50"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <Clock className="h-4 w-4 text-brand-500" />
                <span className="text-xs font-medium text-ink">Schedule</span>
              </button>
            </div>

            <AnimatePresence>
              {scheduleMode === "later" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3">
                    <Label>Date & Time</Label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="mt-2 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
                      <Sparkles className="h-3 w-3 text-brand-500" />
                      Best time: Tomorrow 10:00 AM
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Actions */}
          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={() =>
                handleSave(scheduleMode === "later" ? "scheduled" : "published")
              }
              disabled={
                saving || uploadingMedia || !caption.trim() || selectedPlatforms.size === 0
              }
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : scheduleMode === "later" ? (
                <>
                  <Calendar className="h-4 w-4" />
                  Schedule Post
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Publish Now
                </>
              )}
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => handleSave("draft")}
              disabled={saving || !caption.trim()}
            >
              Save as Draft
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
