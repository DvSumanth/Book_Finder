import React, { useState, useEffect } from "react";
import axios from "axios";
import ClipLoader from "react-spinners/ClipLoader";
import { Empty, Modal, Tooltip, Button } from "antd";
import "./App.css"; // 👈 make sure this line exists

const BookSearchAppInReact = () => {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("math");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const booksPerPage = 10;
  const indexOfLastBook = currentPage * booksPerPage;
  const indexOfFirstBook = indexOfLastBook - booksPerPage;
  const booksOnSinglePage = books.slice(indexOfFirstBook, indexOfLastBook);
  const totalPages = Math.ceil(books.length / booksPerPage);

  const fetchBooks = async () => {
    setLoading(true);
    setBooks([]);
    try {
      const response = await axios.get(
        `https://openlibrary.org/search.json?q=${searchTerm}`
      );
      setBooks(response.data.docs);
      setError(null);
    } catch (error) {
      setError("Error Fetching Data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    fetchBooks();
    setCurrentPage(1);
  };

  const handledPagination = (Page) => {
    setCurrentPage(Page);
  };

  const SeeBooks = (book) => {
    setModalOpen(true);
    setSelectedBook(book);
  };

  return (
    <div
      className={`min-vh-100 p-4 ${
        darkMode ? "bg-dark text-light" : "bg-light text-dark"
      }`}
    >
      <div className="container text-center">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`btn ${darkMode ? "btn-warning" : "btn-info"} mb-3`}
        >
          {darkMode ? "Apply Light Mode" : "Apply Dark Mode"}
        </button>

        <h2 className="fw-bold display-5 text-primary mb-4">
          📚 Book Search App in React
        </h2>

        <form onSubmit={handleSearch} className="d-flex justify-content-center">
          <input
            type="text"
            value={searchTerm}
            placeholder="Enter the Book Name..."
            className="form-control w-50 me-2"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-warning">
            Search
          </button>
        </form>

        {books.length > 0 && searchTerm.trim() && (
          <h5 className="fw-bold text-center mt-4">
            Showing Results for <span className="text-danger">{searchTerm}</span>
          </h5>
        )}

        {loading && (
          <div className="text-center mt-5">
            <ClipLoader color="red" size={100} />
          </div>
        )}

        {!loading && books.length === 0 && (
          <div className="text-center mt-5">
            <h5 className="fw-bold display-6 text-dark">No Books to show</h5>
            <Empty description="No Books Found" />
          </div>
        )}

        <div className="row justify-content-center mt-5">
          {booksOnSinglePage.map((book, index) => (
            <div key={index} className="col-md-4 col-lg-3 mb-4">
              <div
                className={`card h-100 shadow-sm ${
                  darkMode ? "bg-secondary text-light" : "bg-white text-dark"
                }`}
              >
                {book.cover_i ? (
                  <img
                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`}
                    className="card-img-top"
                    alt={`Cover of ${book.title}`}
                  />
                ) : (
                  <div className="card-img-top text-center p-5 bg-light">
                    <Empty description="No Image" />
                  </div>
                )}
                <div className="card-body">
                  <h5 className="card-title">{book.title}</h5>
                  <p>
                    <strong>Author: </strong>
                    {book.author_name?.join(", ") || "Unknown"}
                  </p>
                  <p>
                    <strong>Publisher: </strong>
                    {book.publisher?.[0] || "N/A"}
                  </p>
                  <p>
                    <strong>First Published: </strong>
                    {book.first_publish_year || "N/A"}
                  </p>
                </div>
                <Button
                  type="primary"
                  onClick={() => SeeBooks(book)}
                  className="m-2"
                >
                  See Details
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-center mt-4 flex-wrap">
          {Array.from({ length: totalPages }, (_, index) => (
            <Tooltip
              key={index}
              placement="top"
              color="red"
              title={`${index + 1} Page`}
            >
              <button
                onClick={() => handledPagination(index + 1)}
                className={`btn mx-2 mb-2 ${
                  currentPage === index + 1
                    ? "btn-dark"
                    : "btn-outline-dark"
                }`}
              >
                {index + 1}
              </button>
            </Tooltip>
          ))}
        </div>

        <Modal
          title={selectedBook?.title}
          centered
          open={modalOpen}
          onOk={() => setModalOpen(false)}
          onCancel={() => setModalOpen(false)}
        >
          {selectedBook && (
            <>
              {selectedBook.cover_i && (
                <img
                  src={`https://covers.openlibrary.org/b/id/${selectedBook.cover_i}-L.jpg`}
                  alt={`Cover of ${selectedBook.title}`}
                  style={{
                    width: "100%",
                    height: "300px",
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                />
              )}
              <p>
                <strong>Title:</strong> {selectedBook.title}
              </p>
              <p>
                <strong>Author:</strong>{" "}
                {selectedBook.author_name?.join(", ") || "No Author"}
              </p>
              <p>
                <strong>Publisher:</strong>{" "}
                {selectedBook.publisher?.[0] || "N/A"}
              </p>
              <p>
                <strong>Published:</strong>{" "}
                {selectedBook.first_publish_year || "N/A"}
              </p>
              <p>
                <strong>Language:</strong>{" "}
                {selectedBook.language?.join(", ") || "N/A"}
              </p>
            </>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default BookSearchAppInReact;
