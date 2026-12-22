import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";
import Answer from "./Answer";
import "./QuestionPage.css";

import {
  FaSearch,
  FaPlus,
  FaArrowUp,
  FaArrowDown,
  FaBookmark,
  FaRegBookmark,
  FaShareAlt,
  FaTimes,
} from "react-icons/fa";

const QuestionPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [questions, setQuestions] = useState([]);
  const [myQuestions, setMyQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showAskForm, setShowAskForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [vote, setVote] = useState({});
  const [userVote, setUserVote] = useState({});
  const [bookmarked, setBookmarked] = useState({});
  const [closeVoteCounts, setCloseVoteCounts] = useState({});

  const token = localStorage.getItem("token");

  // FETCH ALL QUESTIONS
  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://subflow-backend-jjsk.onrender.com/api/questions"
      );

      if (response.data.success) {
        const fetchedQuestions = response.data.questions || [];

        setQuestions(fetchedQuestions);

        // Initialize question vote counts from database
        const initialVotes = {};
        const initialCloseVoteCounts = {};

        fetchedQuestions.forEach((question) => {
          initialVotes[question._id] =
            (question.upvotes?.length || 0) -
            (question.downvotes?.length || 0);

          // Restore close-vote counts after page refresh
          initialCloseVoteCounts[question._id] =
            question.closeVotes?.length ?? question.totalCloseVotes ?? 0;
        });

        setVote(initialVotes);
        setCloseVoteCounts(initialCloseVoteCounts);
      }
    } catch (err) {
      console.error("Fetch Questions Error:", err);
      setError(t("questionsLoadFailed"));
    } finally {
      setLoading(false);
    }
  };

  // FETCH MY QUESTIONS
  const fetchMyQuestions = async () => {
    if (!token) return;

    try {
      const response = await axios.get(
        "http://localhost:5000/api/questions/my",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setMyQuestions(response.data.questions || []);
      }
    } catch (err) {
      console.error("Fetch My Questions Error:", err);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    fetchQuestions();
    fetchMyQuestions();
  }, []);

  // SEARCH
  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return questions;

    return questions.filter((question) => {
      const questionTitle = question.title?.toLowerCase() || "";
      const questionDescription =
        question.description?.toLowerCase() || "";

      return (
        questionTitle.includes(query) ||
        questionDescription.includes(query)
      );
    });
  }, [questions, search]);

  // RELATED QUESTIONS
  const relatedQuestions = useMemo(() => {
    let result = [...questions];

    if (search.trim()) {
      const queryWords = search
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 2);

      result = result
        .map((question) => {
          const text = `
            ${question.title || ""}
            ${question.description || ""}
          `.toLowerCase();

          let score = 0;

          queryWords.forEach((word) => {
            if (text.includes(word)) score++;
          });

          return {
            ...question,
            relevanceScore: score,
          };
        })
        .filter((question) => question.relevanceScore > 0)
        .sort((a, b) => {
          if (b.relevanceScore !== a.relevanceScore) {
            return b.relevanceScore - a.relevanceScore;
          }

          return (
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
          );
        });
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    return result.slice(0, 5);
  }, [questions, search]);

  // POST QUESTION
  const handlePostQuestion = async (e) => {
    e.preventDefault();

    if (!token) {
      alert(t("pleaseLoginFirst"));
      navigate("/login");
      return;
    }

    if (!title.trim() || !description.trim()) {
      alert(t("titleDescriptionRequired"));
      return;
    }

    try {
      setPosting(true);

      const response = await axios.post(
        "http://localhost:5000/api/questions",
        {
          title: title.trim(),
          description: description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        alert(t("questionPostedSuccessfully"));

        setTitle("");
        setDescription("");
        setShowAskForm(false);

        await fetchQuestions();
        await fetchMyQuestions();
      }
    } catch (err) {
      console.error("Post Question Error:", err);

      if (err.response?.status === 429) {
        alert(
          err.response?.data?.message ||
          t("dailyQuestionLimitReached")
        );
      } else if (err.response?.status === 401) {
        alert(t("sessionExpired"));
        navigate("/login");
      } else {
        alert(
          err.response?.data?.message ||
          t("questionPostFailed")
        );
      }
    } finally {
      setPosting(false);
    }
  };

  // QUESTION VOTE
  const handleVote = async (questionId, type) => {
    if (!token) {
      alert(t("pleaseLoginFirst"));
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/api/questions/vote",
        {
          questionId,
          type,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      // Update vote count
      setVote((prev) => ({
        ...prev,
        [questionId]: data.upvotes - data.downvotes,
      }));

      // Update current user's vote
      setUserVote((prev) => ({
        ...prev,
        [questionId]: data.userVote,
      }));

      // Update question vote arrays locally
      setQuestions((prev) =>
        prev.map((question) =>
          question._id === questionId
            ? {
              ...question,
              upvotes: Array(data.upvotes).fill(null),
              downvotes: Array(data.downvotes).fill(null),
            }
            : question
        )
      );
    } catch (error) {
      console.log(
        "Vote Error:",
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        alert(t("sessionExpired"));
        navigate("/login");
      } else {
        alert(
          error.response?.data?.message || "Vote failed"
        );
      }
    }
  };


// HANDLE CLOSE 

  const handleCloseQuestion = async (questionId) => {
    if (!token) {
      alert(t("pleaseLoginFirst"));
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:5000/api/questions/close/${questionId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(response.data.message);

      setCloseVoteCounts((prev) => ({
        ...prev,
        [questionId]: response.data.totalCloseVotes ?? (prev[questionId] || 0) + 1,
      }));

      if (response.data.isClosed) {
        setQuestions((prev) => prev.map((question) =>
          question._id === questionId ? { ...question, isClosed: true } : question
        ));
      }

      await fetchQuestions();

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Close vote failed"
      );
    }
  };



  // BOOKMARK
  const handleBookmark = (questionId) => {
    setBookmarked((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // SHARE
  const handleShare = async (question) => {
    try {
      const shareText = `${question.title}\n\n${question.description}`;

      if (navigator.share) {
        await navigator.share({
          title: question.title,
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        alert(t("questionCopied"));
      }
    } catch (err) {
      console.log("Share cancelled.");
    }
  };

  // RELATED QUESTION CLICK
  const handleRelatedQuestionClick = (question) => {
    setSearch(question.title || "");
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "";

    const questionDate = new Date(date);

    if (Number.isNaN(questionDate.getTime())) return "";

    return questionDate.toLocaleDateString(
      t("dateLocale"),
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  if (loading) {
    return (
      <div className="questions-loading">
        {t("loadingQuestions")}
      </div>
    );
  }

  return (
    <div className="questions-page">
      <div className="questions-container">

        {/* HEADER */}
        <div className="questions-header">
          <div>
            <h1>{t("questions")}</h1>
            <p>{t("askShareKnowledge")}</p>
          </div>

          <button
            className="ask-question-btn"
            onClick={() => setShowAskForm(true)}
          >
            <FaPlus />
            {t("askQuestion")}
          </button>
        </div>

        {/* SEARCH */}
        <div className="question-search">
          <FaSearch />

          <input
            type="text"
            placeholder={t("searchQuestions")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              <FaTimes />
            </button>
          )}
        </div>

        {/* MAIN GRID */}
        <div className="questions-grid">

          {/* ALL QUESTIONS */}
          <div className="questions-main">

            <div className="questions-heading">
              <h2>{t("communityQuestions")}</h2>
              <p>
                {t("questionsFound", {
                  count: filteredQuestions.length,
                })}
              </p>
            </div>

            {error && (
              <div className="questions-error">
                {error}
              </div>
            )}

            {filteredQuestions.length === 0 ? (
              <div className="no-questions">
                <h3>{t("noQuestionsFound")}</h3>
                <p>
                  {search
                    ? t("changeSearch")
                    : t("noQuestionsAvailable")}
                </p>
              </div>
            ) : (
              filteredQuestions.map((question) => {
                const questionVotes =
                  vote[question._id] ??
                  (
                    (question.upvotes?.length || 0) -
                    (question.downvotes?.length || 0)
                  );

                return (
                  <div
                    className="question-card"
                    key={question._id}
                  >
                    {/* USER */}
                    <div className="question-user">
                      <div className="user-avatar">
                        {question.user?.name
                          ?.charAt(0)
                          ?.toUpperCase() || "U"}
                      </div>

                      <div>
                        <strong>
                          {question.user?.name || t("user")}
                        </strong>

                        <div className="question-date">
                          {formatDate(question.createdAt)}
                        </div>
                      </div>
                    </div>

                    {/* TITLE */}
                    <h3 className="question-title">
                      {question.title}
                    </h3>

                    {/* DESCRIPTION */}
                    <p className="question-description">
                      {question.description}
                    </p>

                    {/* ACTIONS */}
                    <div className="question-actions">

                      <button
                        className={
                          userVote[question._id] === "up"
                            ? "vote-btn upvoted"
                            : "vote-btn"
                        }
                        onClick={() =>
                          handleVote(question._id, "up")
                        }
                      >
                        <FaArrowUp />
                      </button>

                      <span className="vote-count">
                        {questionVotes}
                      </span>

                      <button
                        className={
                          userVote[question._id] === "down"
                            ? "vote-btn downvoted"
                            : "vote-btn"
                        }
                        onClick={() =>
                          handleVote(question._id, "down")
                        }
                      >
                        <FaArrowDown />
                      </button>

                      <button
                        className="bookmark-btn"
                        onClick={() =>
                          handleBookmark(question._id)
                        }
                        aria-label={t("bookmark")}
                        title={t("bookmark")}
                      >
                        {bookmarked[question._id] ? (
                          <FaBookmark />
                        ) : (
                          <FaRegBookmark />
                        )}
                      </button>

                      <button
                        className="share-btn"
                        onClick={() => handleShare(question)}
                      >
                        <FaShareAlt />
                        {t("share")}
                      </button>

                      <div className="close-vote-wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                        <button
                          className="close-question-btn"
                          onClick={() => handleCloseQuestion(question._id)}
                          disabled={question.isClosed}
                        >
                          {question.isClosed ? "Question Closed" : "Vote to Close"}
                        </button>
                        <span className="close-vote-count" style={{ fontSize: "12px", color: "#64748b" }}>
                          Close votes: {closeVoteCounts[question._id] ?? question.closeVotes?.length ?? 0}/3
                        </span>
                      </div>
                    </div>

                    {/* ANSWERS SECTION */}
                    <Answer
                      questionId={question._id}
                      answers={question.answers || []}
                      isQuestionOwner={false}
                    />

                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="questions-sidebar">

            {/* RELATED QUESTIONS */}
            <div className="sidebar-card">
              <h3>{t("relatedQuestions")}</h3>

              {relatedQuestions.length === 0 ? (
                <p className="sidebar-empty">
                  {t("noRelatedQuestions")}
                </p>
              ) : (
                relatedQuestions.map((question) => (
                  <div
                    className="related-question"
                    key={question._id}
                    onClick={() =>
                      handleRelatedQuestionClick(question)
                    }
                  >
                    <h4>{question.title}</h4>

                    <p>
                      {question.description?.length > 80
                        ? question.description.slice(0, 80) + "..."
                        : question.description}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* MY QUESTIONS */}
            <div className="sidebar-card">
              <h3>{t("myQuestions")}</h3>

              {!token ? (
                <p className="sidebar-empty">
                  {t("loginToSeeQuestions")}
                </p>
              ) : myQuestions.length === 0 ? (
                <p className="sidebar-empty">
                  {t("noQuestionsPosted")}
                </p>
              ) : (
                myQuestions.slice(0, 5).map((question) => (
                  <div
                    className="my-question"
                    key={question._id}
                  >
                    <strong>{question.title}</strong>
                    <p>{formatDate(question.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ASK QUESTION MODAL */}
      {showAskForm && (
        <div className="question-modal-overlay">
          <div className="question-modal">

            <div className="modal-header">
              <h2>{t("askAQuestion")}</h2>

              <button
                onClick={() => setShowAskForm(false)}
                aria-label={t("close")}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handlePostQuestion}>
              <label>{t("questionTitle")}</label>

              <input
                type="text"
                placeholder={t("enterQuestion")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
              />

              <label>{t("description")}</label>

              <textarea
                placeholder={t("explainQuestion")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={7}
              />

              <button
                type="submit"
                disabled={posting}
                className="post-question-btn"
              >
                {posting
                  ? t("posting")
                  : t("postQuestion")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionPage;
