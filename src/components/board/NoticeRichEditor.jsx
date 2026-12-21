import React, { useEffect, useRef, useState } from 'react';
import { EditorContent, Extension, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  ImagePlus,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { compressImageFile, extractNoticeImageIds } from '../../utils/imageUtils';

const FONT_SIZE_OPTIONS = [
  { value: '', label: '글씨 크기 (기본)' },
  { value: '12px', label: '12px · 작게' },
  { value: '14px', label: '14px · 보통' },
  { value: '16px', label: '16px · 약간 크게' },
  { value: '18px', label: '18px · 크게' },
  { value: '22px', label: '22px · 소제목' },
  { value: '26px', label: '26px · 대제목' },
];

const COLOR_PRESETS = [
  { value: '#252A1F', label: '기본 진회색' },
  { value: '#546D31', label: '아보카도 그린' },
  { value: '#8B6208', label: '머스타드 골드' },
  { value: '#DC2626', label: '강조 빨강' },
  { value: '#2563EB', label: '강조 파랑' },
  { value: '#7C3AED', label: '강조 보라' },
  { value: '#6B7280', label: '보조 회색' },
];

const MAX_IMAGES_PER_NOTICE = 5;

const FontSizeExtension = Extension.create({
  name: 'fontSize',
  addOptions() {
    return { types: ['textStyle'] };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize) =>
        ({ chain }) =>
          chain().setMark('textStyle', { fontSize }).run(),
      unsetFontSize:
        () =>
        ({ chain }) =>
          chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

const NoticeImageExtension = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-image-id': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-image-id'),
        renderHTML: (attributes) => {
          if (!attributes['data-image-id']) return {};
          return { 'data-image-id': attributes['data-image-id'] };
        },
      },
    };
  },
});

export function NoticeRichEditor({
  initialHtml,
  editorKey,
  onChangeHtml,
  onImageCompressed,
  onNotify,
}) {
  const fileInputRef = useRef(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const handleImageFilesRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      FontSizeExtension,
      NoticeImageExtension.configure({
        inline: false,
        allowBase64: true,
      }),
    ],
    content: initialHtml || '',
    editorProps: {
      attributes: {
        class:
          'rich-content min-h-[260px] max-h-[520px] overflow-y-auto px-4 py-3 text-sm font-medium text-avocado-ink bg-avocado-cream focus:outline-none',
      },
      handlePaste: (_view, event) => {
        const items = Array.from(event.clipboardData?.items || []);
        const imageFiles = items
          .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
          .map((item) => item.getAsFile())
          .filter(Boolean);
        if (imageFiles.length > 0 && handleImageFilesRef.current) {
          event.preventDefault();
          handleImageFilesRef.current(imageFiles);
          return true;
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files || []).filter((f) =>
          String(f.type || '').startsWith('image/')
        );
        if (files.length > 0 && handleImageFilesRef.current) {
          event.preventDefault();
          handleImageFilesRef.current(files);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChangeHtml(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const currentHtml = editor.getHTML();
    if (initialHtml !== currentHtml) {
      editor.commands.setContent(initialHtml || '', false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, editorKey]);

  const handleImageFiles = async (files) => {
    if (!editor || !files || files.length === 0) return;

    const existingCount = extractNoticeImageIds(editor.getHTML()).length;
    if (existingCount >= MAX_IMAGES_PER_NOTICE) {
      onNotify?.(`⚠️ 한 게시글에는 최대 ${MAX_IMAGES_PER_NOTICE}장까지 첨부할 수 있습니다.`);
      return;
    }

    const availableSlots = MAX_IMAGES_PER_NOTICE - existingCount;
    const targets = Array.from(files).slice(0, availableSlots);

    setIsProcessingImage(true);
    try {
      for (const file of targets) {
        const compressed = await compressImageFile(file);
        onImageCompressed?.(compressed);
        editor
          .chain()
          .focus()
          .setImage({
            src: compressed.dataUrl,
            alt: file.name || '첨부 이미지',
            'data-image-id': compressed.id,
          })
          .createParagraphNear()
          .run();
      }
      onChangeHtml(editor.getHTML());
      if (files.length > availableSlots) {
        onNotify?.(`⚠️ 최대 ${MAX_IMAGES_PER_NOTICE}장 제한으로 일부 사진만 추가되었습니다.`);
      }
    } catch (err) {
      onNotify?.(`⚠️ ${err?.message || '이미지 처리에 실패했습니다.'}`);
    } finally {
      setIsProcessingImage(false);
    }
  };

  handleImageFilesRef.current = handleImageFiles;

  if (!editor) return null;

  const currentFontSize = editor.getAttributes('textStyle').fontSize || '';
  const currentColor = editor.getAttributes('textStyle').color || '#252A1F';

  const toolBtnClass = (active) =>
    `p-1.5 rounded-lg border text-xs font-bold transition-colors ${
      active
        ? 'bg-avocado-olive text-avocado-ivory border-avocado-olive'
        : 'bg-avocado-ivory hover:bg-avocado-sage-soft text-avocado-ink border-avocado-sage'
    }`;

  return (
    <div className="border-2 border-avocado-sage rounded-xl overflow-hidden bg-avocado-cream focus-within:border-avocado-olive transition-colors">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-avocado-paper/90 border-b border-avocado-sage flex flex-wrap items-center gap-1.5">
        {/* Font Size */}
        <select
          aria-label="글씨 크기"
          value={currentFontSize}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              editor.chain().focus().unsetFontSize().run();
            } else {
              editor.chain().focus().setFontSize(val).run();
            }
          }}
          className="bg-avocado-ivory border border-avocado-sage rounded-lg px-2 py-1 text-xs font-bold text-avocado-ink focus:outline-none"
        >
          {FONT_SIZE_OPTIONS.map((opt) => (
            <option key={opt.value || 'default'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="w-px h-5 bg-avocado-sage/70 mx-0.5" />

        {/* Text Formatting */}
        <button
          type="button"
          title="굵게 (Ctrl+B)"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolBtnClass(editor.isActive('bold'))}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="기울기 (Ctrl+I)"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolBtnClass(editor.isActive('italic'))}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="밑줄 (Ctrl+U)"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={toolBtnClass(editor.isActive('underline'))}
        >
          <UnderlineIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="취소선"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={toolBtnClass(editor.isActive('strike'))}
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-avocado-sage/70 mx-0.5" />

        {/* Color Presets & Picker */}
        <div className="flex items-center gap-1 bg-avocado-ivory border border-avocado-sage rounded-lg px-1.5 py-1">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={`글자색: ${c.label}`}
              onClick={() => editor.chain().focus().setColor(c.value).run()}
              className={`w-4 h-4 rounded-full border transition-transform hover:scale-110 ${
                currentColor.toLowerCase() === c.value.toLowerCase()
                  ? 'ring-2 ring-avocado-olive ring-offset-1 border-white'
                  : 'border-black/20'
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
          <label
            title="직접 색상 선택"
            className="ml-0.5 inline-flex items-center cursor-pointer"
          >
            <input
              type="color"
              value={currentColor}
              onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
              className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer"
            />
          </label>
          <button
            type="button"
            title="글자색 초기화"
            onClick={() => editor.chain().focus().unsetColor().run()}
            className="text-avocado-muted hover:text-avocado-ink p-0.5"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        <div className="w-px h-5 bg-avocado-sage/70 mx-0.5" />

        {/* Lists & Quote */}
        <button
          type="button"
          title="글머리 기호 목록"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolBtnClass(editor.isActive('bulletList'))}
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="번호 목록"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolBtnClass(editor.isActive('orderedList'))}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="인용구"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={toolBtnClass(editor.isActive('blockquote'))}
        >
          <Quote className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-5 bg-avocado-sage/70 mx-0.5" />

        {/* Image Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              handleImageFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <button
          type="button"
          disabled={isProcessingImage}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-avocado-sage-soft hover:bg-avocado-sage/60 text-avocado-olive-dark border border-avocado-sage text-xs font-extrabold transition-colors disabled:opacity-50"
        >
          {isProcessingImage ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImagePlus className="w-3.5 h-3.5" />
          )}
          <span>{isProcessingImage ? '압축 중...' : '사진 첨부'}</span>
        </button>
      </div>

      {/* Editor Body */}
      <EditorContent editor={editor} />

      <div className="px-3.5 py-1.5 bg-avocado-paper/60 border-t border-avocado-sage/60 text-[11px] font-semibold text-avocado-muted flex flex-wrap justify-between gap-2">
        <span>💡 사진은 자동 압축 저장됩니다 (글당 최대 {MAX_IMAGES_PER_NOTICE}장 · Ctrl+V / 드래그 첨부 가능)</span>
        <span>굵기 · 색상 · 밑줄 · 기울기 · 글씨 크기 지원</span>
      </div>
    </div>
  );
}
