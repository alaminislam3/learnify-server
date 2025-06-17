require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@onu.csohbmi.mongodb.net/?retryWrites=true&w=majority&appName=Onu`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const articleCollection = client.db("ArticleCol").collection("articles");

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    app.post("/articles", async (req, res) => {
      const body = req.body;
      const result = await articleCollection.insertOne(body);
      res.send(result);
    });

    app.get("/articles", async (req, res) => {
      const result = await articleCollection.find().toArray();
      res.send(result);
    });

    // DELETE
    app.delete("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const result = await articleCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // UPDATE
    app.put("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const updateDoc = {
        $set: req.body,
      };
      const result = await articleCollection.updateOne(
        { _id: new ObjectId(id) },
        updateDoc
      );
      res.send(result);
    });

    app.get("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const article = await articleCollection.findOne({
        _id: new ObjectId(id),
      });
      res.send(article);
    });

    app.get("/articles/category/:cat", async (req, res) => {
      const cat = req.params.cat;
      const result = await articleCollection.find({ category: cat }).toArray();
      res.send(result);
    });

    // like
    app.patch("/articles/:id/like", async (req, res) => {
      const id = req.params.id;

      const result = await articleCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $inc: { likes: 1 } },
        { returnDocument: "after" }
      );

      res.send(result.value);
    });

    // comment
    app.post("/articles/:id/comment", async (req, res) => {
      const id = req.params.id;
      const comment = req.body;

      const result = await articleCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $push: { comments: comment } },
        { returnDocument: "after" }
      );

      res.send(result.value);
    });

    app.get("/myarticles", async (req, res) => {
      const email = req.query.email;

      try {
        const result = await articleCollection
          .find({ authorEmail: email })
          .toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching my articles:", error);
        res.status(500).send({ message: "Server Error" });
      }
    });
    
    
    

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("New website is warming...!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
