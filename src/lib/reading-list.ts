import { writable } from 'svelte/store';

export type ReadingStatus = 'to-read' | 'reading' | 'finished';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: ReadingStatus;
}

export interface BookDetails {
  title: string;
  author: string;
  status: ReadingStatus;
}

interface ReadingListState {
  books: Book[];
  ready: boolean;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export const STORAGE_KEY = 'reading-list.books.v1';

export const STATUS_OPTIONS: { value: ReadingStatus; label: string }[] = [
  { value: 'to-read', label: 'To read' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' }
];

const STARTER_BOOKS: Book[] = [
  {
    id: 'starter-clockmakers-atlas',
    title: 'The Clockmaker’s Atlas',
    author: 'Mara Ellison',
    status: 'to-read'
  },
  {
    id: 'starter-night-trains',
    title: 'A Field Guide to Night Trains',
    author: 'Jonah Bell',
    status: 'reading'
  },
  {
    id: 'starter-orchard-clouds',
    title: 'The Orchard Above the Clouds',
    author: 'Priya Sen',
    status: 'finished'
  }
];

function starterBooks(): Book[] {
  return STARTER_BOOKS.map((book) => ({ ...book }));
}

function isReadingStatus(value: unknown): value is ReadingStatus {
  return STATUS_OPTIONS.some((option) => option.value === value);
}

function parseBooks(value: unknown): Book[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((candidate): Book[] => {
    if (typeof candidate !== 'object' || candidate === null) return [];

    const book = candidate as Record<string, unknown>;
    if (
      typeof book.id !== 'string' ||
      typeof book.title !== 'string' ||
      typeof book.author !== 'string' ||
      !book.id ||
      !book.title.trim() ||
      !book.author.trim()
    ) {
      return [];
    }

    return [
      {
        id: book.id,
        title: book.title.trim(),
        author: book.author.trim(),
        status: isReadingStatus(book.status) ? book.status : 'to-read'
      }
    ];
  });
}

function cleanDetails(details: BookDetails): BookDetails {
  const title = details.title.trim();
  const author = details.author.trim();

  if (!title || !author) {
    throw new Error('A book needs both a title and an author.');
  }

  return {
    title,
    author,
    status: isReadingStatus(details.status) ? details.status : 'to-read'
  };
}

function createId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `book-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

export function createReadingList() {
  const { subscribe, set } = writable<ReadingListState>({ books: [], ready: false });
  let books: Book[] = [];
  let storage: StorageLike | undefined;
  let ready = false;

  function publish() {
    set({ books, ready });

    if (!ready || !storage) return;

    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch {
      // The current session remains usable if browser storage is unavailable.
    }
  }

  function init(browserStorage: StorageLike) {
    storage = browserStorage;

    try {
      const saved = storage.getItem(STORAGE_KEY);
      books = saved === null ? starterBooks() : parseBooks(JSON.parse(saved));
    } catch {
      books = [];
    }

    ready = true;
    publish();
  }

  function addBook(details: BookDetails): Book {
    const book: Book = { id: createId(), ...cleanDetails(details) };
    books = [...books, book];
    publish();
    return book;
  }

  function updateBook(id: string, details: BookDetails) {
    const cleaned = cleanDetails(details);
    books = books.map((book) => (book.id === id ? { ...book, ...cleaned } : book));
    publish();
  }

  function changeStatus(id: string, status: ReadingStatus) {
    if (!isReadingStatus(status)) return;

    books = books.map((book) => (book.id === id ? { ...book, status } : book));
    publish();
  }

  function removeBook(id: string) {
    books = books.filter((book) => book.id !== id);
    publish();
  }

  return { subscribe, init, addBook, updateBook, changeStatus, removeBook };
}

export const readingList = createReadingList();
