import express from 'express';
const app = express();
const port = 3000;
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());


//import db from './services/database.js';



// const frontendPath = path.join(__dirname, 'frontend', 'dist');
// app.use(express.static(frontendPath));

app.use('/media', express.static(path.join(__dirname, 'public', 'torrents')));

import cookieParser from 'cookie-parser';
app.use(cookieParser());


import bodyParser from 'body-parser';
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


// router imports
import apiRouter from './routes/api.js';
import apiAdminRouter from './routes/apiAdmin.js';
import apiUsersRouter from './routes/apiUser.js';
import apiMoviesRouter from './routes/apiMovies.js';


app.use('/api', apiRouter);
app.use('/api/user', apiUsersRouter);
app.use('/api/admin', apiAdminRouter);
app.use('/api/movies', apiMoviesRouter);

//app.use((reg,res,next)=> {
//   res.sendFile(path.join(frontendPath, 'index.html'));
//});

app.use((req, res) => {
    res.status(404).render('shared/errorpage', { error: '404' });
});

app.listen(port, () => {
    console.log(`Server runs on http://localhost:${port}`);
});

function errorHandler(err, req, res, next) {
    res.json({ error: err });
}
app.use(errorHandler)
