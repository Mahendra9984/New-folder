import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    FaArrowUp,
    FaArrowDown,
    FaCheckCircle
} from "react-icons/fa";

const API = import.meta.env.VITE_API_URL || "https://subflow-backend-jjsk.onrender.com";

const Answer = ({ questionId, isQuestionOwner = false }) => {

    const [content, setContent] = useState("");
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState("");

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("token")}`
    });

    // 1. FETCH ANSWERS
    const fetchAnswers = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await axios.get(
                `${API}/api/answers/${questionId}`,
                { headers: getHeaders() }
            );

            setAnswers(res.data.answers || []);

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load answers"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (questionId) {
            fetchAnswers();
        }
    }, [questionId]);

    // 2. POST ANSWER
    const handlePostAnswer = async () => {

        if (!content.trim()) {
            alert("Please write your answer");
            return;
        }

        try {
            setPosting(true);

            await axios.post(
                `${API}/api/answers`,
                {
                    questionId,
                    content
                },
                { headers: getHeaders() }
            );

            setContent("");
            await fetchAnswers();

        } catch (err) {
            alert(
                err.response?.data?.message || "Failed to post answer"
            );
        } finally {
            setPosting(false);
        }
    };

    // 3. UPVOTE / DOWNVOTE
    const handleVote = async (answerId, type) => {

        try {
            await axios.patch(
                `${API}/api/answers/${answerId}/vote`,
                { type },
                { headers: getHeaders() }
            );

            await fetchAnswers();

        } catch (err) {
            alert(
                err.response?.data?.message || "Voting failed"
            );
        }
    };

    // 4. ACCEPT ANSWER
    const handleAcceptAnswer = async (answerId) => {

        const confirmAccept = window.confirm(
            "Are you sure you want to accept this answer?"
        );

        if (!confirmAccept) return;

        try {
            await axios.patch(
                `${API}/api/answers/${answerId}/accept`,
                {},
                { headers: getHeaders() }
            );

            await fetchAnswers();

        } catch (err) {
            alert(
                err.response?.data?.message || "Failed to accept answer"
            );
        }
    };

    return (
        <div style={{
            marginTop: "20px",
            background: "white",
            padding: "20px",
            borderRadius: "12px"
        }}>

            <h3>Answers ({answers.length})</h3>

            {/* ANSWER FORM */}

            <h4>Write Your Answer</h4>

            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your answer here..."
                rows={5}
                style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    resize: "vertical"
                }}
            />

            <button
                onClick={handlePostAnswer}
                disabled={posting}
                style={{
                    marginTop: "10px",
                    padding: "10px 18px",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "7px",
                    cursor: posting ? "not-allowed" : "pointer"
                }}
            >
                {posting ? "Posting..." : "Post Answer"}
            </button>

            <hr style={{ margin: "25px 0" }} />

            {/* ANSWERS LIST */}

            {loading ? (
                <p>Loading answers...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : answers.length === 0 ? (
                <p style={{ color: "#777" }}>
                    No answers yet. Be the first to answer!
                </p>
            ) : (

                answers.map((answer) => (

                    <div
                        key={answer._id}
                        style={{
                            border: answer.isAccepted
                                ? "1px solid green"
                                : "1px solid #eee",
                            padding: "15px",
                            borderRadius: "9px",
                            marginBottom: "15px"
                        }}
                    >

                        <strong>
                            {answer.user?.name || "User"}
                        </strong>

                        {answer.isAccepted && (
                            <span style={{
                                color: "green",
                                marginLeft: "10px"
                            }}>
                                <FaCheckCircle /> Accepted Answer
                            </span>
                        )}

                        <p style={{
                            lineHeight: "1.6",
                            whiteSpace: "pre-wrap"
                        }}>
                            {answer.content}
                        </p>

                        {/* UPVOTE */}

                        <button
                            onClick={() => handleVote(answer._id, "up")}
                        >
                            <FaArrowUp />
                            {" "}{answer.upvotes?.length || 0}
                        </button>

                        {/* DOWNVOTE */}

                        <button
                            onClick={() => handleVote(answer._id, "down")}
                            style={{ marginLeft: "10px" }}
                        >
                            <FaArrowDown />
                            {" "}{answer.downvotes?.length || 0}
                        </button>

                        {/* ACCEPT ANSWER */}

                        {isQuestionOwner && !answer.isAccepted && (
                            <button
                                onClick={() =>
                                    handleAcceptAnswer(answer._id)
                                }
                                style={{
                                    marginLeft: "10px",
                                    color: "green",
                                    cursor: "pointer"
                                }}
                            >
                                Accept Answer
                            </button>
                        )}

                    </div>
                ))
            )}

        </div>
    );
};

export default Answer;
