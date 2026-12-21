import mongoose from "mongoose";
import CommunityPost from "../models/CommunityPost.js";


export const createPost = async (req, res) => {
    try {
        const { image, content } = req.body
        // check the presence of image and content 
        if (!content?.trim() && !image?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Post content or image is required"
            });
        }
        const post = await CommunityPost.create({
            author: req.user,
            content: content || "",
            image: image || ""
        });
        return res.status(201).json({
            success: true,
            message: "Post Created Successfully",
            post
        })
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({
            success: false,
            message: "error"
        });
    }

}
export const getPost = async (req, res) => {
    try {
        // Post find kro 
        const Post = await CommunityPost.find()
            .populate("author", "name email")
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            count: Post.length,
            Post
        });
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({
            success: false,
            message: "ERROR"
        });
    }
}

export const like = async (req, res) => {
    try {
        const user = req.user;
        const postId = req.params.id;

        const post = await CommunityPost.findById(postId);
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        const alreadyLiked = post.likes.some(
            (id) => id.toString() == user.toString()
        );
        if (alreadyLiked) {
            post.likes.pull(user);
        } else {
            post.likes.push(user);
        }
        await post.save();

        return res.status(200).json({
            success: true,
            message: alreadyLiked ? "Post unliked" : "Post Liked",
            likes: post.likes
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


// COMMENT
export const comment = async (req, res) => {
    try {
        const user = req.user;
        const postId = req.params.id;
        const { text } = req.body;
        if(!text?.trim()){
            return res.status(400).json({
                success: false,
                message:"  comment text require"
            });
        }
        const post = await CommunityPost.findById(postId)
        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }
        post.comments.push({
            user: user,
            text: text
        });

        await post.save();
        return res.status(200).json({
            success: true,
            message: " comment"
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// DELETE THE POST 
export const Delete = async (req, res) => {
    try {
        const postId = req.params.id;
        const post = await CommunityPost.findById(postId)
        if (!post) {
            return res.status(404).json({
                success: false,
                message: " Post not found"
            });
        }
        if (post.author.toString() !== req.user.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can delete only your own post"
            })
        }
        await post.deleteOne();
        return res.status(200).json({
            success: true,
            message: "post deleted successfully"
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}




// UPDATE COMMUNITY POST
export const updatePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const { content, image } = req.body;

        const post = await CommunityPost.findById(postId);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (post.author.toString() !== req.user.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can edit only your own post"
            });
        }

        if (content !== undefined) {
            post.content = content;
        }

        if (image !== undefined) {
            post.image = image;
        }

        await post.save();

        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            post
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};





export const searchPost = async (req, res) => {
    try {
        const { q } = req.query;

        // 1. Check karo ki q empty to nahi hai
        if (!q?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Search querry is required"
            });
        }

        // 2. CommunityPost.find() se matching posts search karo
        const post = await CommunityPost.find(
            {
                content: { $regex: q, $options: "i" }
            }
        )
        .populate("author", "name email")
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            count: post.length,
            posts: post
          
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};