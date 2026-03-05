import express, { Request, Response } from "express";
import { z, ZodError } from "zod";

const app = express();
const PORT = 3000;

app.use(express.json());

/* -------------------------
PHASE 1 — PING ROUTE
------------------------- */

app.get("/ping", (req: Request, res: Response) => {
  res.json({ message: "pong" });
});

/* -------------------------
PHASE 2 — RANDOM PERSON
------------------------- */

const randomUserSchema = z.object({
  results: z.array(
    z.object({
      name: z.object({
        first: z.string(),
        last: z.string()
      }),
      location: z.object({
        country: z.string()
      })
    })
  )
});

app.get("/random-person", async (req: Request, res: Response) => {
  try {
    const response = await fetch("https://randomuser.me/api/");
    const data = await response.json();

    const parsed = randomUserSchema.parse(data);

    if (!parsed.results.length) {
      return res.status(404).json({ error: "No user found" });
    }

    const person = parsed.results[0]!;

    res.json({
      fullName: `${person.name.first} ${person.name.last}`,
      country: person.location.country
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch random person" });
  }
});

/* -------------------------
PHASE 3 — POST USERS
------------------------- */

const userSchema = z.object({
  name: z.string().min(3).max(12),
  age: z.number().min(18).max(100).optional().default(28),
  email: z.string().email().transform((val) => val.toLowerCase())
});

app.post("/users", (req: Request, res: Response) => {
  try {
    const validatedUser = userSchema.parse(req.body);

    res.status(201).json({
      message: "User created successfully",
      user: validatedUser
    });

  } catch (error) {

    if (error instanceof ZodError) {
      return res.status(400).json({
        message: "Validation failed",
        errors: error
      });
    }

    res.status(500).json({ error: "Something went wrong" });
  }
});

/* -------------------------
CHALLENGE — RANDOM LOGIN
------------------------- */

const loginSchema = z.object({
  results: z.array(
    z.object({
      login: z.object({
        username: z.string()
      }),
      registered: z.object({
        date: z.string()
      })
    })
  )
});

app.get("/random-login", async (req: Request, res: Response) => {
  try {
    const response = await fetch("https://randomuser.me/api/");
    const data = await response.json();

    const parsed = loginSchema.parse(data);

    if (!parsed.results.length) {
      return res.status(404).json({ error: "No user found" });
    }

    const user = parsed.results[0]!;

    const username = user.login.username;
    const date = user.registered.date.split("T")[0];

    res.json({
      username,
      registered: date,
      summary: `${username} (registered on ${date})`
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch login data" });
  }
});

/* -------------------------
OPTIONAL — RANDOM ADDRESS
------------------------- */

const addressSchema = z.object({
  results: z.array(
    z.object({
      location: z.object({
        city: z.string(),
        postcode: z.union([z.string(), z.number()])
      })
    })
  )
});

app.get("/random-address", async (req: Request, res: Response) => {
  try {
    const response = await fetch("https://randomuser.me/api/");
    const data = await response.json();

    const parsed = addressSchema.parse(data);

    if (!parsed.results.length) {
      return res.status(404).json({ error: "No address found" });
    }

    const location = parsed.results[0]!.location;

    res.json({
      city: location.city,
      postcode: location.postcode
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch address" });
  }
});

/* -------------------------
START SERVER
------------------------- */

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});