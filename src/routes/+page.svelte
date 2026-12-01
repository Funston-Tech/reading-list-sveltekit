<script lang="ts">
  import { onMount, tick } from 'svelte';
  import '../app.css';
  import {
    readingList,
    STATUS_OPTIONS,
    type Book,
    type ReadingStatus
  } from '../lib/reading-list';

  let title = '';
  let author = '';
  let status: ReadingStatus = 'to-read';
  let editingId: string | null = null;
  let titleInput: HTMLInputElement;
  let announcement = '';

  $: books = $readingList.books;
  $: readingCount = books.filter((book) => book.status === 'reading').length;
  $: finishedCount = books.filter((book) => book.status === 'finished').length;

  onMount(() => {
    readingList.init(window.localStorage);
  });

  function resetForm() {
    title = '';
    author = '';
    status = 'to-read';
    editingId = null;
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!title.trim() || !author.trim()) return;

    if (editingId) {
      readingList.updateBook(editingId, { title, author, status });
      announcement = `${title.trim()} was updated.`;
    } else {
      readingList.addBook({ title, author, status });
      announcement = `${title.trim()} was added to your shelf.`;
    }

    resetForm();
  }

  async function startEdit(book: Book) {
    editingId = book.id;
    title = book.title;
    author = book.author;
    status = book.status;
    await tick();
    titleInput.focus();
  }

  async function cancelEdit() {
    resetForm();
    await tick();
    titleInput.focus();
  }

  function changeBookStatus(id: string, event: Event) {
    const select = event.currentTarget as HTMLSelectElement;
    readingList.changeStatus(id, select.value as ReadingStatus);
  }

  function removeBook(book: Book) {
    readingList.removeBook(book.id);
    announcement = `${book.title} was removed from your shelf.`;
    if (editingId === book.id) resetForm();
  }

  async function focusTitleInput() {
    await tick();
    titleInput.focus();
  }
</script>

<svelte:head>
  <title>My Reading List</title>
  <meta
    name="description"
    content="A simple, personal place to keep track of the books you want to read, are reading, and have finished."
  />
  <meta name="theme-color" content="#f5f1e8" />
</svelte:head>

<div class="app-shell">
  <header class="site-header page-width">
    <div class="brand" aria-label="Reading list">
      <img src="/favicon.svg" alt="" width="38" height="38" />
      <span>reading list<span class="brand-period">.</span></span>
    </div>
    <div class="device-note"><span class="device-dot"></span>Saved on this device</div>
  </header>

  <main class="page-width">
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <p class="eyebrow">MY PERSONAL LIBRARY</p>
        <h1 id="page-title">Every book has<br /><em>its place.</em></h1>
        <p class="hero-description">
          Keep your reading life in one quiet corner—from the first spark of interest to the final page.
        </p>
      </div>

      <div class="reading-summary" aria-label="Reading summary">
        <div class="summary-item">
          <strong>{books.length}</strong>
          <span>On the shelf</span>
        </div>
        <div class="summary-item">
          <strong>{readingCount}</strong>
          <span>Reading now</span>
        </div>
        <div class="summary-item">
          <strong>{finishedCount}</strong>
          <span>Finished</span>
        </div>
      </div>
    </section>

    <div class="content-grid">
      <section class="library" aria-labelledby="library-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">YOUR COLLECTION</p>
            <h2 id="library-title">Your books</h2>
          </div>
          <span class="book-total">{books.length} {books.length === 1 ? 'book' : 'books'}</span>
        </div>

        {#if !$readingList.ready}
          <div class="loading-state" role="status">Opening your bookshelf…</div>
        {:else if books.length === 0}
          <div class="empty-state">
            <div class="empty-illustration" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <path d="M13 15h16c5 0 9 4 9 9v27c0-5-4-9-9-9H13V15Z" />
                <path d="M51 15H38v36c0-5 4-9 9-9h4V15Z" />
                <path d="M20 23h10M20 29h10M45 23h-2M45 29h-2" />
              </svg>
            </div>
            <h3>Your shelf is waiting.</h3>
            <p>Add a book to begin your reading list.</p>
            <button class="text-button" type="button" onclick={focusTitleInput}>
              Add your first book <span aria-hidden="true">→</span>
            </button>
          </div>
        {:else}
          <ul class="book-list" aria-label="Books">
            {#each books as book, index (book.id)}
              <li>
                <article class="book-card">
                  <span class="book-number" aria-hidden="true"
                    >{String(index + 1).padStart(2, '0')}</span
                  >
                  <div class="book-details">
                    <h3>{book.title}</h3>
                    <p>by <span>{book.author}</span></p>
                  </div>
                  <div class="book-controls">
                    <select
                      class="status-select status-{book.status}"
                      aria-label="Reading status for {book.title}"
                      value={book.status}
                      onchange={(event) => changeBookStatus(book.id, event)}
                    >
                      {#each STATUS_OPTIONS as option}
                        <option value={option.value}>{option.label}</option>
                      {/each}
                    </select>
                    <div class="book-actions">
                      <button
                        class="icon-button"
                        type="button"
                        aria-label="Edit {book.title}"
                        onclick={() => startEdit(book)}
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m12.8 3.7 3.5 3.5M4 16l1-4 8.8-8.8a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L8 15l-4 1Z" />
                        </svg>
                        <span>Edit</span>
                      </button>
                      <button
                        class="icon-button remove-button"
                        type="button"
                        aria-label="Remove {book.title}"
                        onclick={() => removeBook(book)}
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="M3 5h14M8 2h4l1 3H7l1-3ZM5 5l1 13h8l1-13M8 8v7M12 8v7" />
                        </svg>
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            {/each}
          </ul>
        {/if}
      </section>

      <aside class="editor" class:editing={editingId !== null} aria-labelledby="editor-title">
        <div class="editor-heading">
          <p class="eyebrow">{editingId ? 'UPDATE DETAILS' : 'ADD TO YOUR SHELF'}</p>
          <h2 id="editor-title">{editingId ? 'Edit book' : 'Found your next read?'}</h2>
          <p>{editingId ? 'Make your changes below.' : 'Add it here so it won’t slip away.'}</p>
        </div>

        <form onsubmit={handleSubmit} autocomplete="off">
          <div class="field">
            <label for="book-title">Title</label>
            <input
              id="book-title"
              bind:this={titleInput}
              bind:value={title}
              placeholder="e.g. The Secret Garden"
              maxlength="160"
              required
            />
          </div>
          <div class="field">
            <label for="book-author">Author</label>
            <input
              id="book-author"
              bind:value={author}
              placeholder="e.g. Frances Hodgson Burnett"
              maxlength="120"
              required
            />
          </div>
          <div class="field">
            <label for="book-status">Status</label>
            <select id="book-status" bind:value={status}>
              {#each STATUS_OPTIONS as option}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
          </div>

          <button class="primary-button" type="submit">
            <span>{editingId ? 'Save changes' : 'Add book'}</span>
            <span aria-hidden="true">{editingId ? '✓' : '+'}</span>
          </button>
          {#if editingId}
            <button class="cancel-button" type="button" onclick={cancelEdit}>Cancel editing</button>
          {/if}
        </form>

        <p class="storage-note">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="4" y="8" width="12" height="9" rx="2" />
            <path d="M7 8V5a3 3 0 0 1 6 0v3" />
          </svg>
          Your books stay in this browser.
        </p>
      </aside>
    </div>
  </main>

  <footer class="site-footer page-width">
    <span>A quiet place for your reading life.</span>
    <span>Read at your own pace.</span>
  </footer>
</div>

<p class="sr-only" role="status" aria-live="polite">{announcement}</p>
