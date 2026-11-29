import bookModel from '../models/bookModel.js';

export async function getBooks(request, response) {
  const books = await bookModel.getBooks();
  response.json(books);
}

export async function getBookById(request, response) {
  const id = Number(request.params.id);
  const book = await bookModel.getBookById(id);

  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }

  response.json(book);
}

export async function createBook(request, response) {
  const newBook = await bookModel.createBook(request.body);
  response.status(201).json(newBook);
}

export async function deleteBook(request, response) {
  const id = Number(request.params.id);
  const book = await bookModel.getBookById(id);

  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }

  await bookModel.deleteBook(id);
  response.status(204).end();
}
