if(process.env.NODE_ENV != "production"){
require('dotenv').config()
}


const express = require("express");  
const app = express();
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const expressError = require("./utils/expressError.js");
const { listingSchema, reviewSchema} = require('./schema');
const Review = require("./models/review.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const userRouter = require("./routes/user.js");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");



const path = require("path");
const methodOverride = require("method-override")

const dbUrl = process.env.ATLASDB_URL;


main()
.then(()=>{
    console.log("Connected to db");
}).catch((err)=>{
    console.log(err)
});

    async function main() {
  await mongoose.connect(dbUrl);
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
     mongoUrl: dbUrl,
      crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", ()=>{
    console.log("ERROR in MONGO SESSION STORE",err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie:{
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    },
};

// app.get("/",(req,res)=>{
//     res.send("Hi, Iam root")
// });



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


// In app.js, after passport.session()
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// Mount user routes with /users base path
app.use("/", userRouter);
// Mount listing routes
app.use("/listings", listingsRouter);
// Mount review routes
app.use("/listings/:id/reviews" ,reviewsRouter);


app.all(/.*/, (req, res, next) => {
    next(new expressError(404, "page not found"));
});


app.use((err,req,res,next)=>{
    let{statusCode=500,message="Sometthing went wrong"}= err;
   res.status(statusCode).render("error.ejs",{err})
    // res.status(statusCode).send(message);
})



app.listen(8080, ()=>{
    console.log("server is listening to 8080");
});

