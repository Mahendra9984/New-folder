import nodemailer from "nodemailer"
import "dotenv/config"
import User from "../models/User.js";
import bcrypt from "bcryptjs";
const sendResetOTP = async (req, res) => {
    try {

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        //1, req.body se email lena 
        const { email } = req.body;
        //2. email se user find krna 
        const existingUser = await User.findOne({
            email: email
        });

        //3. User nhi mila to error response

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        //4. OTP Generate krana hai
        const otp = Math.floor(
            100000 + Math.random() * 900000
        );
        // existingUser.resetOtp = otp;
        existingUser.otp = otp.toString();


        //5. OTP ki expiry bnana hai 

        existingUser.otpExpire = new Date(
            Date.now() + 2 * 60 * 1000
        );



        //6.user se otp aur expiry dono save krna 

        await existingUser.save()

        //7. existing email pr sending function call krna 
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your reset Password OTP",
            text: `Your OTP is ${otp} . It is valid for 2 minutes only, THANK YOU `


        })

        //8. Success response dena
        return res.status(200).json({
            success: true,
            message: "Done"
        })
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "There is a Server error"
        })
    }
}
// =================================VERIFY OTP ===========================================>

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: " email and otp are required"
            });
        }
        const Email = email.trim().toLowerCase();
        const user = await User.findOne({
            email: Email
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "USER NOT FOUND"
            });
        }
        if (!user.otp || user.otp != otp.toString()) {
            return res.status(401).json({
                success: false,
                message: "Invalid otp"
            });
        }
        if (!user.otpExpire || user.otpExpire < new Date()) {
            return res.status(401).json({
                success: false,
                message: "OTP Expired"
            });
        }
        return res.status(200).json({
            success: true,
            message:"Verify Successfully"
        })

    } catch (error) {

        return res.status(500).json({
            message: "Server error"
        });

    }
};


// arrow function
// try block
// email aur otp  lo req.body se MTLB USER SE LENA 
// email aur otp n mile to 400 chlao

// fir btao ki email humare sare lowercase me rhenge
// fir existing email check kro ki hai y nhi
// ab check ki agr user n mile to 404 chlao
//!user.otp || user.otp !== otp.toString() agr tp n match kre to ye chlao
// agr otp expire  ho jaye to !user.otpExpire user.otpExpire < new Date() 401 chlao
// db me save kro aur eske bdd successfull response chla do





//===================================== RESET PASSWORD  ===================================
const resetPassword = async(req, res)=> {
    try {
        
        const { email, otp, newPassword} = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Paaword, email and otp are required"
            });
        }
        const Email = email.trim().toLowerCase();
        const user = await User.findOne({
            email: Email
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "USER NOT FOUND"
            });
        }
        if (!user.otp || user.otp != otp.toString()) {
            return res.status(401).json({
                success: false,
                message: "Invalid otp"
            });
        }
        if (!user.otpExpire || user.otpExpire < new Date()) {
            return res.status(401).json({
                success: false,
                message: "OTP Expired"
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        user.otp = null;
        user.otpExpire = null;

        await user.save();
        return res.status(200).json({
            success: true,
            message: "Password reset Successfully"
        })
        

    } catch (error) {

        return res.status(500).json({
            message: "Server error"
        });

    }

}



export { sendResetOTP, verifyOtp , resetPassword}