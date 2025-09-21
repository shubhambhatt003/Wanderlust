const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js")
const listingControllers = require("../controllers/listings.js");
const multer = require("multer");
const storage = require("../cloudConfig.js")
const upload = multer({storage});


router
.route("/")
.get( wrapAsync(listingControllers.index))
.post(
    isLoggedIn,
    upload.single('listing[image]'),   
    validateListing, 
    
wrapAsync(listingControllers.createListing)
)


router
.route("/new")
.get( isLoggedIn, listingControllers.renderNewForm);

router.
route("/signup")
.get(listingControllers.signupRedirect);

router
.route("/:id")
.get(wrapAsync(listingControllers.showListing))
.put(isLoggedIn, isOwner, upload.single('listing[image]'),validateListing, wrapAsync(listingControllers.updateListing))
.delete(isLoggedIn, isOwner, wrapAsync(listingControllers.destroyListing));

router
.route("/:id/edit")
.get(isLoggedIn, isOwner, wrapAsync(listingControllers.renderEditForm));

module.exports = router;
