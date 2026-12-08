"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import dynamic from "next/dynamic";
import { ImageIcon, Loader2, Paperclip, Send, Smile, Upload, X } from "lucide-react";
import type { EmojiClickData } from "emoji-picker-react";
import toast from "react-hot-toast";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });

const MAX_IMAGE_WIDTH = 900;
const MAX_DATA_URL_BYTES = 750_000;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        while (dataUrl.length > MAX_DATA_URL_BYTES && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        if (dataUrl.length > MAX_DATA_URL_BYTES) {
          reject(new Error("Image is too large even after compression. Try a smaller photo."));
          return;
        }

        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface MessageInputProps {
  chatRoomId: string;
  message: string;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
  image: string | null;
  setImage: React.Dispatch<React.SetStateAction<string | null>>;
  sending: boolean;
  onSend: () => Promise<void>;
}

export default function MessageInput({
  message,
  setMessage,
  image,
  setImage,
  sending,
  onSend,
}: MessageInputProps) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetModal = () => {
    setShowUploadModal(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setProcessing(false);
  };

  const handleAttach = async () => {
    if (!selectedFile) {
      toast.error("Choose an image first");
      return;
    }

    setProcessing(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(selectedFile);
      setImage(compressedDataUrl);
      toast.success("Image attached");
      resetModal();
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Failed to process image";
      toast.error(errMsg);
      setProcessing(false);
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessage((prev) => prev + emojiData.emoji);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setShowEmojiPicker(false);
    await onSend();
  };

  return (
    <div className="relative bg-canvas px-4 pb-4 pt-2 sm:px-6">
      {image && (
        <div className="mb-2 inline-flex items-center gap-2 rounded-2xl border border-hairline bg-white p-1.5 pr-3 shadow-bubble">
          <img src={image} alt="Attached preview" className="h-10 w-10 rounded-xl object-cover" />
          <span className="text-xs font-medium text-ink">Image attached</span>
          <button
            type="button"
            onClick={() => setImage(null)}
            aria-label="Remove attached image"
            className="rounded-full p-1 text-muted hover:bg-canvas hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {showEmojiPicker && (
        <div className="absolute bottom-20 right-4 z-30 overflow-hidden rounded-2xl border border-hairline shadow-shell sm:right-6">
          <EmojiPicker onEmojiClick={handleEmojiClick} lazyLoadEmojis />
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-1.5 rounded-full border border-hairline bg-white py-1.5 pl-2.5 pr-1.5 shadow-composer transition focus-within:border-obsidian/25">
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            aria-label="Attach image"
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition ${
              image ? "bg-obsidian text-white" : "text-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            aria-label="Toggle emoji picker"
            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full transition ${
              showEmojiPicker ? "bg-canvas text-ink" : "text-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <Smile className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a message..."
            className="w-full bg-transparent px-2 py-2 text-sm text-ink placeholder:text-muted/75 focus:outline-none"
          />

          <button
            type="submit"
            disabled={sending || (!message.trim() && !image)}
            aria-label="Send message"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-obsidian text-white transition hover:bg-obsidian/85 active:scale-95 disabled:opacity-40"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 -translate-x-[1px]" />
            )}
          </button>
        </div>
      </form>

      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-[24px] border border-hairline bg-white p-6 shadow-shell">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-obsidian" />
                <h3 className="text-sm font-semibold text-ink">Attach an image</h3>
              </div>
              <button
                type="button"
                onClick={resetModal}
                aria-label="Close upload modal"
                className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {previewUrl ? (
              <div className="mb-4 overflow-hidden rounded-2xl border border-hairline bg-canvas">
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  className="max-h-56 w-full object-cover"
                />
              </div>
            ) : (
              <label className="mb-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-canvas/60 px-4 py-8 text-center transition hover:border-obsidian/30 hover:bg-canvas">
                <Upload className="mb-2 h-6 w-6 text-muted" />
                <span className="text-xs font-medium text-ink">Click to select an image</span>
                <span className="mt-0.5 text-[11px] text-muted">PNG, JPG, GIF, or WebP</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetModal}
                disabled={processing}
                className="rounded-full border border-hairline px-4 py-2 text-xs font-medium text-ink hover:bg-canvas disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleAttach()}
                disabled={!selectedFile || processing}
                className="flex items-center gap-1.5 rounded-full bg-obsidian px-4 py-2 text-xs font-medium text-white transition hover:bg-obsidian/90 disabled:opacity-40"
              >
                {processing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Attach</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
