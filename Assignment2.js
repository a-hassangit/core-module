const path = require("node:path");
const fs = require("node:fs");
const { EventEmitter } = require("node:events");
const { encode } = require("node:punycode");
const { createGzip } = require("node:zlib");
const { pipeline } = require("node:stream");
const http = require("node:http");
const { json } = require("node:stream/consumers");

// 1. Write a function that logs the current file path and directory.
function logCurrentPaths() {
  console.log({ File: __filename, Dir: __dirname });
}

logCurrentPaths();
//2. Write a function that takes a file path and returns its file name.
const getFileName = (filePath) => {
  return path.basename(filePath);
};
const fileName = getFileName("/user/files/report.pdf");
console.log(fileName);

//3. Write a function that builds a path from an object
const buildPath = (formatPath) => {
  return path.format(formatPath);
};
console.log(buildPath({ dir: "/folder", name: "app", ext: ".js" })); // "/folder/app.js"

// 4. Write a function that returns the file extension from a given file path.
const getFileExt = (filePath) => {
  return path.extname(filePath);
};
console.log(getFileExt("/docs/readme.md"));

//5. Write a function that parses a given path and returns its name and ext.
const getNameAndExt = (filePath) => {
  const parseFile = path.parse(filePath);
  return { Name: parseFile.name, Ext: parseFile.ext };
};
console.log(getNameAndExt("/home/app/main.js"));

//6. Write a function that checks whether a given path is absolute.
const isAbsolute = (filePath) => {
  return path.isAbsolute(filePath);
};
console.log(isAbsolute("/home/user/file.txt"));

//7. Write a function that joins multiple segments
const joinMultipleSegments = (...paths) => {
  return path.join(...paths);
};
console.log(joinMultipleSegments("src", "components", "App.js"));

//8. Write a function that resolves a relative path to an absolute one.
const getAbsolutePath = (filePath) => {
  return path.resolve(filePath);
};
console.log(getAbsolutePath("./index.js"));

//9. Write a function that joins two paths.
const joinTwoPaths = (pathOne, pathTwo) => {
  return path.join(pathOne, pathTwo);
};
console.log(joinTwoPaths("/folder1", "folder2/file.txt"));

//10. Write a function that deletes a file asynchronously.
const deleteFile = (filePath) => {
  fs.unlink(filePath, (error) => {
    if (error) {
      console.log(error);
      return;
    }
    console.log(`The ${path.basename(filePath)} is deleted`);
  });
};
deleteFile("/path/to/file.txt");

//11. Write a function that creates a folder synchronously.
function createFolderSync(folderPath) {
  try {
    fs.mkdirSync(folderPath, { recursive: true });
    console.log("Success");
  } catch (err) {
    console.error("Failed to create folder:", err.message);
  }
}
createFolderSync("./new-folder");

//12. Create an event emitter that listens for a "start" event and logs a welcome message.
const event = new EventEmitter();
event.on("start", () => {
  console.log("Welcome event triggered!");
});
event.emit("start");

//13. Emit a custom "login" event with a username parameter.
event.on("login", (username) => {
  console.log(`User logged in: ${username}`);
});

event.emit("login", "Ahmed");

//14. Read a file synchronously and log its contents
try {
  const content = fs.readFileSync("./notes.txt", "utf-8");
  console.log(`The file content => ${content}`);
} catch (error) {
  console.log(error);
}

//15. Write asynchronously to a file.
function writeFileAsync(filePath, content) {
  fs.writeFile(filePath, content, "utf8", (err) => {
    if (err) {
      console.error("Failed to write file:", err.message);
      return;
    }
    console.log("Saved asynchronously");
  });
}
writeFileAsync("./async.txt", "Async save");

//16. Check if a directory exists
const dirPath = path.resolve("./notes.txt");
const result = fs.existsSync(dirPath);
console.log(result);

//17. Write a function that returns the OS platform and CPU architecture.
const os = require("node:os");

function getSystemInfo() {
  return {
    Platform: os.platform(),
    Arch: os.arch(),
  };
}
console.log(getSystemInfo());

//8. Use a readable stream to read a file in chunks and log each chunk.
const filePath = path.resolve("./big.txt");
const readStream = fs.createReadStream(filePath, {
  encoding: "utf-8",
  highWaterMark: 50,
});
readStream.on("data", (chunk) => {
  console.log(chunk);
  console.log(
    "____________________________________________________________________________",
  );
});

//19. Use readable and writable streams to copy content from one file to another.
const readStream2 = fs.createReadStream("./source.txt");
const writeStream = fs.createWriteStream("./dest.txt");

readStream2.on("data", (chunk) => {
  writeStream.write(chunk);
});

readStream2.on("end", () => {
  writeStream.end();
  console.log("File copied using streams");
});

readStream2.on("error", (err) => {
  console.log(err);
});

//20. Create a pipeline that reads a file, compresses it, and writes it to another file
const readStream3 = fs.createReadStream("./data.txt");
const zip = createGzip();
const writeStream3 = fs.createWriteStream("./data.txt.gz");
pipeline(readStream3, zip, writeStream3, (err) => {
  if (err) {
    console.log("error");
  } else {
    console.log("Done");
  }
});

/* -_____________________________________ Part2: Simple CRUD Operations Using HTTP_____________________________________- */
//1)Create an API that adds a new user to your users stored in a JSON file

const server = http.createServer((req, res) => {
  const { url, method } = req;

  if (url === "/user" && method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const { name, age, email } = JSON.parse(body);

        fs.readFile("./users.json", "utf8", (readErr, fileData) => {
          if (readErr) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ message: "Failed to read users file." }),
            );
          }

          const usersObj = fileData.trim() ? JSON.parse(fileData) : {};

          let emailExists = false;
          for (const key in usersObj) {
            if (usersObj[key].email === email) {
              emailExists = true;
              break;
            }
          }

          if (emailExists) {
            res.writeHead(409, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ message: "Email already exists." }),
            );
          }

          let maxId = 0;
          for (const key in usersObj) {
            const currentId = Number(usersObj[key].id);
            if (currentId > maxId) {
              maxId = currentId;
            }
          }
          const newId = maxId + 1;

          usersObj[String(newId)] = {
            id: newId,
            name,
            age,
            email,
          };

          fs.writeFile(
            "./users.json",
            JSON.stringify(usersObj, null, 2),
            (writeErr) => {
              if (writeErr) {
                res.writeHead(500, { "content-type": "application/json" });
                return res.end(
                  JSON.stringify({ message: "Failed to save user." }),
                );
              }

              res.writeHead(201, { "content-type": "application/json" });
              res.end(JSON.stringify({ message: "User added successfully." }));
            },
          );
        });
      } catch (parseErr) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid JSON body." }));
      }
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found." }));
  }

  req.on("error", (err) => console.log(err));
  res.on("error", (err) => console.log(err));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

//2)Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL

const server = http.createServer((req, res) => {
  const { url, method } = req;

  const parts = url.split("/");
  const isUserByIdRoute =
    parts.length === 3 && parts[1] === "user" && parts[2] !== "";

  if (isUserByIdRoute && method === "PATCH") {
    const id = parts[2];
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const updates = JSON.parse(body);

        fs.readFile("./users.json", "utf8", (readErr, fileData) => {
          if (readErr) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ message: "Failed to read users file." }),
            );
          }

          const usersObj = fileData.trim() ? JSON.parse(fileData) : {};

          if (!usersObj[id]) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({ message: "User ID not found." }));
          }

          if (updates.name !== undefined) usersObj[id].name = updates.name;
          if (updates.age !== undefined) usersObj[id].age = updates.age;
          if (updates.email !== undefined) usersObj[id].email = updates.email;

          fs.writeFile(
            "./users.json",
            JSON.stringify(usersObj, null, 2),
            (writeErr) => {
              if (writeErr) {
                res.writeHead(500, { "content-type": "application/json" });
                return res.end(
                  JSON.stringify({ message: "Failed to update user." }),
                );
              }

              const message =
                updates.age !== undefined && Object.keys(updates).length === 1
                  ? "User age updated successfully."
                  : "User updated successfully.";

              res.writeHead(200, { "content-type": "application/json" });
              res.end(JSON.stringify({ message }));
            },
          );
        });
      } catch (parseErr) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid JSON body." }));
      }
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found." }));
  }

  req.on("error", (err) => console.log(err));
  res.on("error", (err) => console.log(err));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

//3)Create an API that deletes a User by ID. The user id should be retrieved from the URL

const server = http.createServer((req, res) => {
  const { url, method } = req;

  const parts = url.split("/");
  const isUserByIdRoute =
    parts.length === 3 && parts[1] === "user" && parts[2] !== "";

  if (isUserByIdRoute && method === "DELETE") {
    const id = parts[2];

    fs.readFile("./users.json", "utf8", (readErr, fileData) => {
      if (readErr) {
        res.writeHead(500, { "content-type": "application/json" });
        return res.end(
          JSON.stringify({ message: "Failed to read users file." }),
        );
      }

      const usersObj = fileData.trim() ? JSON.parse(fileData) : {};

      if (!usersObj[id]) {
        res.writeHead(404, { "content-type": "application/json" });
        return res.end(JSON.stringify({ message: "User ID not found." }));
      }

      delete usersObj[id];

      fs.writeFile(
        "./users.json",
        JSON.stringify(usersObj, null, 2),
        (writeErr) => {
          if (writeErr) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ message: "Failed to delete user." }),
            );
          }

          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "User deleted successfully." }));
        },
      );
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found." }));
  }

  req.on("error", (err) => console.log(err));
  res.on("error", (err) => console.log(err));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

//4)Create an API that gets all users from the JSON file
const server = http.createServer((req, res) => {
  const { url, method } = req;

  if (url === "/user" && method === "GET") {
    fs.readFile("./users.json", "utf8", (readErr, fileData) => {
      if (readErr) {
        res.writeHead(500, { "content-type": "application/json" });
        return res.end(
          JSON.stringify({ message: "Failed to read users file." }),
        );
      }

      const usersObj = fileData.trim() ? JSON.parse(fileData) : {};

      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(usersObj, null, 2));
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found." }));
  }

  req.on("error", (err) => console.log(err));
  res.on("error", (err) => console.log(err));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

//5)Create an API that gets User by ID.

const server = http.createServer((req, res) => {
  const { url, method } = req;

  const parts = url.split("/");
  const isUserByIdRoute =
    parts.length === 3 && parts[1] === "user" && parts[2] !== "";

  if (isUserByIdRoute && method === "GET") {
    const id = parts[2];

    fs.readFile("./users.json", "utf8", (readErr, fileData) => {
      if (readErr) {
        res.writeHead(500, { "content-type": "application/json" });
        return res.end(
          JSON.stringify({ message: "Failed to read users file." }),
        );
      }

      const usersObj = fileData.trim() ? JSON.parse(fileData) : {};

      if (!usersObj[id]) {
        res.writeHead(404, { "content-type": "application/json" });
        return res.end(JSON.stringify({ message: "User not found." }));
      }

      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(usersObj[id], null, 2));
    });
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found." }));
  }

  req.on("error", (err) => console.log(err));
  res.on("error", (err) => console.log(err));
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
/*********************************************************************************************************************0*/

//node --no-deprecation Assignment2.js
//node --watch Assignment2.js
