import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  TextRun,
} from 'docx';
import {COVER_THEMES, DEFAULT_AUTHOR_NAME, DEFAULT_STORY_TITLE, HERO_SNOWGLOBE_IMAGE} from '../data/stops';
import {CoverThemeId} from '../types/story';
import {sanitizeFilename} from './exportPdf';

interface ExportDocxOptions {
  title: string;
  author: string;
  paragraphs: string[];
  coverThemeId: CoverThemeId;
}

async function fetchImageBytes(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

export async function exportStoryToDocx(options: ExportDocxOptions): Promise<void> {
  const theme = COVER_THEMES.find((t) => t.id === options.coverThemeId) ?? COVER_THEMES[0];
  const title = options.title.trim() || DEFAULT_STORY_TITLE;
  const author = options.author.trim() || DEFAULT_AUTHOR_NAME;
  const imageBytes = await fetchImageBytes(HERO_SNOWGLOBE_IMAGE);

  const coverChildren: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 360, after: 280},
      shading: {
        type: ShadingType.CLEAR,
        color: 'auto',
        fill: theme.docxBgHex,
      },
      children: [
        new TextRun({
          text: '❄  Зимова казка з чарівної снігової кулі  ❄',
          font: 'Georgia',
          size: 24,
          color: theme.docxTextHex,
          italics: true,
        }),
      ],
    }),
  ];

  if (imageBytes) {
    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: {before: 240, after: 360},
        children: [
          new ImageRun({
            data: imageBytes,
            transformation: {
              width: 280,
              height: 280,
            },
            type: 'jpg',
          }),
        ],
      }),
    );
  }

  coverChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 240, after: 200},
      border: {
        top: {color: theme.docxBorderHex, space: 12, style: BorderStyle.SINGLE, size: 12},
        bottom: {color: theme.docxBorderHex, space: 12, style: BorderStyle.SINGLE, size: 12},
      },
      shading: {
        type: ShadingType.CLEAR,
        color: 'auto',
        fill: theme.docxBgHex,
      },
      children: [
        new TextRun({
          text: title,
          font: 'Georgia',
          size: 44,
          bold: true,
          color: theme.docxTextHex,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 260, after: 120},
      children: [
        new TextRun({
          text: `Автор: ${author}`,
          font: 'Calibri',
          size: 28,
          bold: true,
          color: '2C4666',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 420, after: 0},
      children: [
        new TextRun({
          text: `Оформлення обкладинки: ${theme.name}`,
          font: 'Calibri',
          size: 20,
          color: '60738A',
        }),
      ],
    }),
    new Paragraph({
      children: [new PageBreak()],
    }),
  );

  const storyHeaderParagraphs: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 120, after: 120},
      children: [
        new TextRun({
          text: title,
          font: 'Georgia',
          size: 36,
          bold: true,
          color: '1E2A3B',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: {before: 0, after: 360},
      border: {
        bottom: {color: 'B9CDE3', space: 10, style: BorderStyle.SINGLE, size: 8},
      },
      children: [
        new TextRun({
          text: `Автор: ${author}`,
          font: 'Calibri',
          size: 24,
          italics: true,
          color: '4B5D75',
        }),
      ],
    }),
  ];

  const bodyParagraphs: Paragraph[] = options.paragraphs.map(
    (paragraph) =>
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: {
          before: 120,
          after: 220,
          line: 340,
        },
        indent: {
          firstLine: 420,
        },
        children: [
          new TextRun({
            text: paragraph,
            font: 'Georgia',
            size: 25, // 12.5pt
            color: '1E2A3B',
          }),
        ],
      }),
  );

  const endingDecor = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: {before: 360, after: 120},
    children: [
      new TextRun({
        text: '❄  •  ❄  •  ❄',
        font: 'Calibri',
        size: 24,
        color: '6F9AC7',
      }),
    ],
  });

  const doc = new Document({
    creator: author,
    title,
    description: 'Зимова казка, створена у творчій вправі «Таємниці снігової кулі»',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 1260,
              right: 1260,
              bottom: 1260,
              left: 1260,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Таємниці снігової кулі',
                    font: 'Calibri',
                    size: 18,
                    color: '7A8FA6',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `${title} — ${author}`,
                    font: 'Calibri',
                    size: 18,
                    color: '7A8FA6',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          ...coverChildren,
          ...storyHeaderParagraphs,
          ...bodyParagraphs,
          endingDecor,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(title, 'зимова_історія')}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
