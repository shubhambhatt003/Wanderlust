const Listing = require("./models/listing");
const Review = require("./models/review")
const expressError = require("./utils/expressError.js");
const { listingSchema} = require('./schema');
const {reviewSchema} = require('./schema');

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create listing!");
       return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req,res,next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner = async(req,res,next) =>{
    let {id}= req.params;
     let listing = await Listing.findById(id);
        if(!listing.owner.equals(res.locals.currentUser._id)){
            req.flash("error","You are not the owner of this listing");
           return res.redirect(`/listings/${id}`);
        }
        next();
}

module.exports.validateListing = (req, res, next) => {
    // If image is a string, convert to object
    if (typeof req.body.listing.image === "string") {
        if (req.body.listing.image.trim() !== "") {
            req.body.listing.image = {
                filename: "listingimage",
                url: req.body.listing.image
            };
        } else {
            delete req.body.listing.image; // Let Mongoose use the default
        }
    }
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new expressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.validateReview = (req,res,next)=> {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new expressError(400, errMsg);
    } else {
        next();
    }
};

module.exports.isReviewAuthor = async(req,res,next) =>{
    let {id,reviewId}= req.params;
     let review = await Review.findById(reviewId);
        if(!review.author.equals(res.locals.currentUser._id)){
            req.flash("error","You are not the author of the review");
           return res.redirect(`/listings/${id}`);
        }
        next();
}