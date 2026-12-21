
import React, { useEffect, useState } from "react";
import {
    TiMessages
} from "react-icons/ti";
import {
    IoMdNotificationsOutline
} from "react-icons/io";
import {
    FaCircleQuestion
} from "react-icons/fa6";

import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Sidebar from "./Sidebar.jsx";
import "./CommunityFeed.css";

const API = "http://localhost:5000/api";

const CommunityFeed = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const token = localStorage.getItem("token");

    // Logged-in user
    const [user, setUser] = useState(null);
    const [profileImageError, setProfileImageError] = useState(false);

    // Posts
    const [posts, setPosts] = useState([]);
    const [loadingPosts, setLoadingPosts] = useState(false);

    // Create post
    const [content, setContent] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [posting, setPosting] = useState(false);

    // Search
    const [searchText, setSearchText] = useState("");

    // Comments
    const [commentBox, setCommentBox] = useState(null);
    const [commentText, setCommentText] = useState("");

    // Messages
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Get logged-in user's profile
    useEffect(() => {
        const getUserProfile = async () => {
            if (!token) {
                navigate("/");
                return;
            }

            try {
                const response = await axios.get(
                    `${API}/users/getProfile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (response.data.success) {
                    setUser(response.data.user);
                }
            } catch (error) {
                console.error(
                    "PROFILE ERROR:",
                    error.response?.data || error.message
                );
            }
        };

        getUserProfile();
    }, [navigate, token]);

    // Get all posts from backend
    const getPosts = async () => {
        if (!token) return;

        try {
            setLoadingPosts(true);
            setErrorMessage("");

            const response = await axios.get(
                `${API}/community/get`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("COMMUNITY POSTS:", response.data);

            if (Array.isArray(response.data.Post)) {
                setPosts(response.data.Post);
            } else if (Array.isArray(response.data.posts)) {
                setPosts(response.data.posts);
            } else {
                setPosts([]);
            }
        } catch (error) {
            console.error(
                "GET POSTS ERROR:",
                error.response?.data || error.message
            );

            setErrorMessage(t("postLoadingFailed"));
        } finally {
            setLoadingPosts(false);
        }
    };

    useEffect(() => {
        getPosts();
    }, [token]);

    // Get profile's first letter
    const getProfileLetter = (name) => {
        if (name && name.trim()) {
            return name.trim().charAt(0).toUpperCase();
        }

        return "U";
    };

    // Create post
    const handleCreatePost = async (event) => {
        event.preventDefault();

        if (!content.trim() && !selectedImage) {
            setErrorMessage(t("addImageOrText"));
            return;
        }

        try {
            setPosting(true);
            setErrorMessage("");
            setSuccessMessage("");

            let imageData = "";

            if (selectedImage) {
                imageData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();

                    reader.onload = () => resolve(reader.result);
                    reader.onerror = () => reject(
                        new Error("Does not read the image")
                    );

                    reader.readAsDataURL(selectedImage);
                });
            }

            const response = await axios.post(
                `${API}/community/create`,
                {
                    content: content.trim(),
                    image: imageData
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("CREATE POST RESPONSE:", response.data);

            setContent("");
            setSelectedImage(null);
            setSuccessMessage(t("postCreatedSuccessfully"));

            await getPosts();
        } catch (error) {
            console.error(
                "CREATE POST ERROR:",
                error.response?.data || error.message
            );

            setErrorMessage(
                error.response?.data?.message ||
                t("postCreationFailed")
            );
        } finally {
            setPosting(false);
        }
    };

    // Like a post
    const handleLike = async (postId) => {
        try {
            const response = await axios.post(
                `${API}/community/like/${postId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("LIKE RESPONSE:", response.data);

            await getPosts();
        } catch (error) {
            console.error(
                "LIKE ERROR:",
                error.response?.data || error.message
            );
        }
    };

    // Submit a comment
    const handleComment = async (postId) => {
        if (!commentText.trim()) {
            setErrorMessage(t("writeComment"));
            return;
        }

        try {
            const response = await axios.post(
                `${API}/community/comment/${postId}`,
                {
                    text: commentText.trim()
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("COMMENT RESPONSE:", response.data);

            setCommentText("");
            setCommentBox(null);

            await getPosts();
        } catch (error) {
            console.error(
                "COMMENT ERROR:",
                error.response?.data || error.message
            );
        }
    };

    // Delete a post
    const handleDelete = async (postId) => {
        const confirmed = window.confirm(
            t("deletePostConfirmation")
        );

        if (!confirmed) return;

        try {
            const response = await axios.delete(
                `${API}/community/Delete/${postId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("DELETE RESPONSE:", response.data);

            await getPosts();
        } catch (error) {
            console.error(
                "DELETE ERROR:",
                error.response?.data || error.message
            );
        }
    };

    // Search posts
    const handleSearch = async (event) => {
        event.preventDefault();

        if (!searchText.trim()) {
            await getPosts();
            return;
        }

        try {
            setLoadingPosts(true);
            setErrorMessage("");

            const response = await axios.get(
                `${API}/community/Search`,
                {
                    params: {
                        search: searchText.trim()
                    },
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("SEARCH RESPONSE:", response.data);

            if (Array.isArray(response.data.Post)) {
                setPosts(response.data.Post);
            } else if (Array.isArray(response.data.posts)) {
                setPosts(response.data.posts);
            } else {
                setPosts([]);
            }
        } catch (error) {
            console.error(
                "SEARCH ERROR:",
                error.response?.data || error.message
            );

            setErrorMessage(t("searchFailed"));
        } finally {
            setLoadingPosts(false);
        }
    };

    // Share post link
    const handleShare = async (postId) => {
        const postUrl =
            `${window.location.origin}/community/${postId}`;

        try {
            await navigator.clipboard.writeText(postUrl);
            setSuccessMessage(t("postLinkCopied"));
        } catch (error) {
            console.error("SHARE ERROR:", error.message);
            setErrorMessage(t("postLinkCopyFailed"));
        }
    };

    // Helper: author details
    const getAuthorName = (post) => {
        if (typeof post.author === "object" && post.author !== null) {
            return post.author.name || post.author.username || "User";
        }

        return "User";
    };

    const getAuthorPhoto = (post) => {
        if (typeof post.author === "object" && post.author !== null) {
            return post.author.profilephoto || "";
        }

        return "";
    };

    const getAuthorId = (post) => {
        if (typeof post.author === "object" && post.author !== null) {
            return post.author._id;
        }

        return post.author;
    };

    return (
        <div className="community-page">

            {/* Sidebar */}
            <Sidebar />

            {/* Main content */}
            <main className="community-main">

                {/* Header */}
                <header className="community-header">
                    <div>
                        <h1>{t("communityFeed")}</h1>
                        <p>{t("connectShareLearn")}</p>
                    </div>

                    <div className="community-header-actions">
                        <button
                            type="button"
                            title={t("notifications")}
                            onClick={() => navigate("/notifications")}
                        >
                            <IoMdNotificationsOutline />
                        </button>

                        <button
                            type="button"
                            title={t("help")}
                            onClick={() => navigate("/help")}
                        >
                            <FaCircleQuestion />
                        </button>

                        <button
                            type="button"
                            className="community-profile-button"
                            onClick={() => navigate("/profile")}
                        >
                            {user?.profilephoto && !profileImageError ? (
                                <img
                                    src={user.profilephoto}
                                    alt={t("profile")}
                                    onError={() => setProfileImageError(true)}
                                />
                            ) : (
                                <span>
                                    {getProfileLetter(user?.name)}
                                </span>
                            )}
                        </button>
                    </div>
                </header>

                {/* Search */}
                <form
                    className="community-search"
                    onSubmit={handleSearch}
                >
                    <input
                        type="text"
                        placeholder={t("searchPosts")}
                        value={searchText}
                        onChange={(event) =>
                            setSearchText(event.target.value)
                        }
                    />

                    <button type="submit">
                        {t("search")}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSearchText("");
                            getPosts();
                        }}
                    >
                        {t("clear")}
                    </button>
                </form>

                {/* Messages */}
                {errorMessage && (
                    <p className="community-error">
                        {errorMessage}
                    </p>
                )}

                {successMessage && (
                    <p className="community-success">
                        {successMessage}
                    </p>
                )}

                {/* Create Post */}
                <section className="create-post-card">
                    <div className="create-post-user">
                        {user?.profilephoto && !profileImageError ? (
                            <img
                                src={user.profilephoto}
                                alt={t("yourProfile")}
                                onError={() => setProfileImageError(true)}
                            />
                        ) : (
                            <span className="community-avatar">
                                {getProfileLetter(user?.name)}
                            </span>
                        )}

                        <div>
                            <h3>{user?.name || t("yourProfile")}</h3>
                            <p>{t("shareWithCommunity")}</p>
                        </div>
                    </div>

                    <form onSubmit={handleCreatePost}>
                        <textarea
                            placeholder={t("whatsOnYourMind")}
                            value={content}
                            onChange={(event) =>
                                setContent(event.target.value)
                            }
                            maxLength={2000}
                        />

                        <div className="create-post-actions">
                            <label className="add-photo-button">
                                {t("addPhoto")}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event) => {
                                        const file = event.target.files?.[0];

                                        if (file && file.size > 5 * 1024 * 1024) {
                                            setErrorMessage(
                                                t("imageSizeLimit")
                                            );
                                            event.target.value = "";
                                            return;
                                        }

                                        setErrorMessage("");
                                        setSelectedImage(file || null);
                                    }}
                                />
                            </label>

                            <button
                                type="submit"
                                disabled={posting}
                            >
                                {posting ? t("posting") : t("post")}
                            </button>
                        </div>

                        {selectedImage && (
                            <div className="selected-image-preview">
                                <img
                                    src={URL.createObjectURL(selectedImage)}
                                    alt={t("selectedImagePreview")}
                                />

                                <button
                                    type="button"
                                    onClick={() => setSelectedImage(null)}
                                >
                                    {t("removeImage")}
                                </button>
                            </div>
                        )}
                    </form>
                </section>

                {/* Posts Feed */}
                <section className="community-feed-list">
                    <h2>{t("recentPosts")}</h2>

                    {loadingPosts && (
                        <p>{t("loadingPosts")}</p>
                    )}

                    {!loadingPosts && posts.length === 0 && (
                        <div className="empty-community-feed">
                            <TiMessages />
                            <h3>{t("noPostsYet")}</h3>
                            <p>{t("beFirstToShare")}</p>
                        </div>
                    )}

                    {!loadingPosts && posts.map((post) => {
                        const authorName = getAuthorName(post);
                        const authorPhoto = getAuthorPhoto(post);
                        const authorId = getAuthorId(post);

                        const likes = Array.isArray(post.likes)
                            ? post.likes
                            : [];

                        const comments = Array.isArray(post.comments)
                            ? post.comments
                            : [];

                        const currentUserId = user?._id || user?.id;

                        const isLiked = likes.some((like) => {
                            const likeId =
                                typeof like === "object"
                                    ? like._id
                                    : like;

                            return (
                                currentUserId &&
                                likeId &&
                                String(likeId) === String(currentUserId)
                            );
                        });

                        const isOwner =
                            currentUserId &&
                            authorId &&
                            String(authorId) === String(currentUserId);

                        return (
                            <article
                                className="community-post-card"
                                key={post._id}
                            >
                                {/* Post author */}
                                <div className="post-user">
                                    {authorPhoto ? (
                                        <img
                                            src={authorPhoto}
                                            alt={authorName}
                                            onError={(event) => {
                                                event.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />
                                    ) : (
                                        <span className="community-avatar">
                                            {getProfileLetter(authorName)}
                                        </span>
                                    )}

                                    <div className="post-user-info">
                                        <h3>{authorName}</h3>
                                        <span>
                                            {post.createdAt
                                                ? new Date(
                                                    post.createdAt
                                                ).toLocaleString(t("dateLocale"))
                                                : t("recently")}
                                        </span>
                                    </div>

                                    {isOwner && (
                                        <button
                                            type="button"
                                            className="delete-post-button"
                                            onClick={() =>
                                                handleDelete(post._id)
                                            }
                                        >
                                            {t("delete")}
                                        </button>
                                    )}
                                </div>

                                {/* Post text */}
                                {post.content && (
                                    <div className="post-content">
                                        <p>{post.content}</p>
                                    </div>
                                )}

                                {/* Post image */}
                                {post.image && post.image.trim() !== "" && (
                                    <div className="post-main-image">
                                        <img
                                            src={post.image}
                                            alt={t("communityPost")}
                                        />
                                    </div>
                                )}

                                {/* Post actions */}
                                <div className="post-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleLike(post._id)
                                        }
                                    >
                                        {isLiked ? "❤️" : "🤍"}{" "}
                                        {likes.length} {t("likes")}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCommentBox(
                                                commentBox === post._id
                                                    ? null
                                                    : post._id
                                            )
                                        }
                                    >
                                        💬 {comments.length} {t("comments")}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleShare(post._id)
                                        }
                                    >
                                        {t("share")}
                                    </button>
                                </div>

                                {/* Existing comments */}
                                {comments.length > 0 && (
                                    <div className="post-comments">
                                        {comments.map((comment, index) => (
                                            <div
                                                className="post-comment"
                                                key={comment._id || index}
                                            >
                                                <strong>
                                                    {comment.user?.name ||
                                                        comment.author?.name ||
                                                        t("user")}
                                                </strong>

                                                <p>
                                                    {comment.text || ""}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add comment */}
                                {commentBox === post._id && (
                                    <div className="add-comment-box">
                                        <input
                                            type="text"
                                            placeholder={t("writeAComment")}
                                            value={commentText}
                                            onChange={(event) =>
                                                setCommentText(
                                                    event.target.value
                                                )
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleComment(post._id)
                                            }
                                        >
                                            {t("comment")}
                                        </button>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </section>

                {/* People to follow */}
                <section className="follow">
                    <h3>{t("peopleToFollow")}</h3>
                    <p>{t("noSuggestionsAvailable")}</p>
                </section>

            </main>
        </div>
    );
};

export default CommunityFeed;
