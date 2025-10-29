import React , {useState, useEffect} from "react";
import axios from "axios";
import ClipLoader from "react-spinners/ClipLoader";
import { Empty, Modal,Tooltip ,Button} from "antd";


const BookSearchAppInReact = () => {

    const [books, setBooks] = useState([]);
    const [searchTerm, setSearchTerm] = useState("math");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [darkMode, setDarkMode] = useState(false);

    const [modalOpen, setModalOpen]=useState(false);
    const [selectedBook, setSelectedBook] = useState({});
    const [currentPage, setCurrentPage] = useState(1);

    const booksPerPage = 10;
    const indexOfLastBook = currentPage * booksPerPage; 
    const indexOfFirstBook = indexOfLastBook - booksPerPage; 
    const booksOnSinglePage = books.slice(indexOfFirstBook,indexOfLastBook);
    const totalPages = Math.ceil(books.length / booksPerPage);

    const fetchBooks = async () => {
        setLoading(true);   
        setBooks([]);      
      
        try {
            const response = await axios.get(`https://openlibrary.org/search.json?q=${searchTerm}`); 
            console.log(response);
            console.log(response.data);
            console.log(response.data.docs);
            setBooks(response.data.docs); 
        } catch (error) {
            console.log("Error Fetching The Data : ", error);
            setError("Error Fetching The Data: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleSearch = (e) => {    
        e.preventDefault();
        if(!searchTerm.trim()) return; 
        fetchBooks(); 
        setCurrentPage(1);
    };

    const handledPagination = (Page) =>{
        setCurrentPage(Page);
    };

    if(error) {
        return(
            <div className="text-container mt-5 mb-5">
                <h2 className="fw-bold display-4 text-danger">{error} Please Try Again</h2>
            </div>
        );
    }
    
    useEffect(() => {
        const savedMode = localStorage.getItem("darkMode") === "true";
        setDarkMode(savedMode);
    }, []);
  
    useEffect(() => {
        localStorage.setItem("darkMode", darkMode);
    }, [darkMode]);
  
    const SeeBooks = (book) => {
        setModalOpen(true);
        setSelectedBook(book);
    };

    return(
        <div className="mt-4 mb-4 container">

            <div className="text-center">
                <button onClick={() => setDarkMode(!darkMode)} className={`btn ${darkMode ? "btn-warning" : "btn-info"}`}>
                    {darkMode ? "Apply Light Mode" : "Apply Dark Mode"}
                </button>
            </div>

            <h2 className="mb-4 fw-bold text-center display-4 text-primary">
                📚Book Search App In React with Pagination
            </h2>

            <form onSubmit={handleSearch} className="mt-5">
                <div className="input-group">              
                    <input 
                        type="text"
                        value={searchTerm} 
                        placeholder="Enter the Book Name to Search a Book..." 
                        className="form-control" 
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit" className="btn btn-warning">Search Book</button>
                </div>
            </form>

            {books.length > 0 && searchTerm.trim() && (
                <h5 className="fw-bold display-4 text-center mt-3">
                    Showing Results for <strong className="text-danger">{searchTerm}</strong>
                </h5>
            )}

            {loading && (
                <div className="text-center mt-5">
                    <ClipLoader color="red" size={100}/>
                </div>
            )}

            {!loading && books.length === 0 && (
                <div className="text-center mt-5">
                    <h5 className="text-center display-4 fw-bold text-dark">No Books to show</h5>
                    <Empty description="No Books To show"/>
                </div>
            )}

            <div className="row justify-content-center mt-5">
                {booksOnSinglePage.map((book, index) => (
                    <div key={index} className="col-md-4 col-xxl-4 col-xs-12 mb-4">
                        <div className="card h-100">
                            {book.cover_i ? (
                                <img
                                    src={`https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`}
                                    className="card-img-top"
                                    alt={`Cover of ${book.title}`}
                                />
                            ) : (
                                <div className="card-img-top text-center p-5 bg-light">
                                    <Empty description="No Image to show"/>
                                </div>
                            )}
                            <div className="card-body">
                                <h5 className="card-title">Name : {book.title}</h5>
                                <p className="card-text"><strong>First Publish year:</strong> {book.first_publish_year || "N/A"}</p>
                                <p className="card-text"><strong>E-Book Access :</strong> {book.ebook_access || "N/A"}</p>
                                <p className="card-text"><strong>Publisher : </strong>{book.publisher?.[0] || "N/A"}</p>
                                <p className="card-text"><strong>Author : </strong>{book.author_name?.join(", ") || "Unknown"}</p>
                            </div>
                            <Button type="primary" onClick={() => SeeBooks(book)}>See Book Details</Button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="d-flex justify-content-center mt-4">
                {Array.from({length: totalPages}, (_, index) => (
                    <Tooltip key={index} placement="top" color="red" arrow={true} title={`${index + 1} Pages`}>
                        <button 
                            onClick={() => handledPagination(index + 1)}
                            className={`btn mx-2 ${currentPage === index + 1 ? "btn-dark" : "btn-outline-dark"}`}
                        >
                            {index + 1}
                        </button>
                    </Tooltip>
                ))}
            </div>

            <Modal
                title={`${selectedBook?.title}`}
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
                                className="card-img-top"
                                alt={`Cover of ${selectedBook.title}`}
                                style={{width:'100%',height:'300px',borderRadius:'10px',objectFit:'cover'}}
                            />
                        )}
                        <p><strong>Title: </strong>{selectedBook.title}</p>
                        <p><strong>Author: </strong>{selectedBook.author_name?.join(", ") || "No Author Name"}</p>
                        <p><strong>Publisher : </strong>{selectedBook.publisher?.[0] || "N/A"}</p>
                        <p><strong>Publish Year :</strong>{selectedBook.first_publish_year || "No Date"}</p>
                        <p><strong>Language:</strong>{selectedBook.language?.join(",") || "N/A"}</p>
                    </>
                )}
            </Modal>

        </div>
    );
};

export default BookSearchAppInReact;
