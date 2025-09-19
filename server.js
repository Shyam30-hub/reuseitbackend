const express = require('express');
const http = require('http');
const cors = require('cors');
const authRoutes = require('./routes/auth.js');
const productRouter = require('./routes/productRouter');
const CategoryRouter = require('./routes/categoryrouter.js');
const catgeoryAdminRouter = require('./routes/categoryAdmin.js');
const { Server } = require('socket.io');
const chatSocket = require('./sockets/chatsocket');
const chatRoutes = require('./routes/chatRoutes.js');
require('dotenv').config();
const authMiddleware = require('./middleware/authmiddleware.js');
const LocationRoutes = require('./routes/locationRoutes.js');
const offerroutes = require('./routes/offerRoutes.js');
const reviewroutes = require('./routes/reviewroutes.js');
const reportroutes= require('./routes/reportroutes.js');
const paymentroutes = require('./routes/paymentroutes.js');

const app = express();

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


app.get('/', (req, res) => {
  res.send('Server is working!');
});


app.use('/api/auth', authRoutes);
app.use('/api/products', productRouter);
app.use('/api/category',CategoryRouter);
app.use('/api/category/admin',catgeoryAdminRouter);
app.use('/api/location',LocationRoutes);
app.use('/api/offer',offerroutes);
app.use('/api/review',reviewroutes);
app.use('/api/report',reportroutes);
app.use('/api/payment',paymentroutes);

app.use(express.json());
app.use('/api/chat', authMiddleware,chatRoutes);

chatSocket(io);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
