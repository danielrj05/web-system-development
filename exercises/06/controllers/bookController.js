import bookModel from '../models/bookModel.js';
import { bookSchema, idSchema } from '../db/bookSchema.js';

export async function getBooks(request, response) {
  const books = await bookModel.getBooks();
  response.json(books);
}

export async function getBookById(request, response) {
  const result = idSchema.safeParse(Number(request.params.id));
  if (result.error) {
    return response.status(400).json({ error: 'invalid id' });
  }

  const book = await bookModel.getBookById(result.data);
  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }

  response.json(book);
}

export async function createBook(request, response) {
  const result = bookSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const newBook = await bookModel.createBook(result.data);
  response.status(201).json(newBook);
}

export async function deleteBook(request, response) {
  const result = idSchema.safeParse(Number(request.params.id));
  if (result.error) {
    return response.status(400).json({ error: 'invalid id' });
  }

  const book = await bookModel.getBookById(result.data);
  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }

  await bookModel.deleteBook(result.data);
  response.status(204).end();
}
