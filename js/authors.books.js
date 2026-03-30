export class AuthorBooksService {
    constructor(client) {
        this.client = client;
    }

    async getBooksByAuthor(authorId) {
        return this.client.get(`/authors/${authorId}/books`);
    }
}