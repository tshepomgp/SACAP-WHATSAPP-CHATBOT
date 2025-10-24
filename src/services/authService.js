// authService.js
const fs = require("fs");
const myConsole = new console.Console(fs.createWriteStream("./logs.txt"));

// Mock user database - Replace with your actual database query
function validateUser(username, password) {
    // TODO: Replace this with your actual database query
    const users = [
        { 
            username: "munetsi", 
            password: "pass123", 
            name: "Munetsi Chiunda", 
            membershipNo: "SAC-1234" 
        },
        { 
            username: "tshepo2512", 
            password: "pass456", 
            name: "Tshepo Mataboge", 
            membershipNo: "SAC-5678" 
        },
        { 
            username: "vusi", 
            password: "pass", 
            name: "Vusi Lubisi", 
            membershipNo: "SAC-007" 
        }
    ];

    const user = users.find(u => 
        u.username.toLowerCase() === username.toLowerCase() && 
        u.password === password
    );

    if (user) {
        myConsole.log("User authenticated:", username);
        return {
            success: true,
            user: {
                name: user.name,
                membershipNo: user.membershipNo
            }
        };
    }

    myConsole.log("Authentication failed:", username);
    return { success: false };
}

module.exports = {
    validateUser
};