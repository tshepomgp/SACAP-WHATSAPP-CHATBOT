const https = require("https");
const fs = require("fs");
const debugConsole = new console.Console(fs.createWriteStream("./whatsapp-debug.txt"));

function SendWhatsAppMessage(textResponse, number){
    const data = JSON.stringify({
        "messaging_product": "whatsapp",
        "to": number,
        "type": "text",
        "text": {
            "body": textResponse
        }
    });

    debugConsole.log("=== Sending WhatsApp Message ===");
    debugConsole.log("To:", number);
    debugConsole.log("Message:", textResponse);

    const options = {
        host: "graph.facebook.com",
        path: "/v22.0/912367945283279/messages",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer EAAUVLZBJOqBsBPl2gKPKba7ZByPqcUxDl8X4KT155qoh9GhOjsGZAdg5VEyidNbwVdAvPCYRwl0RkY32gRIScG4pqF4SNOlhkWtAoZAQFgXZCCoyRIeTxnYo02PrerDZAizuBZC1DCiun3GIp2YLPBWm3aqEIlXm0GFfodilKRj2h9bjfZB3blAYn4ZB9cAZB8KBLe0wZDZD",
        }
    };

    const req = https.request(options, res => {
        let responseData = '';
        
        res.on("data", d => {
            responseData += d;
        });

        res.on("end", () => {
            debugConsole.log("Response:", responseData);
        });
    });

    req.on("error", error => {
        debugConsole.log("ERROR:", error);
        console.error("WhatsApp API Error:", error);
    });

    req.write(data);
    req.end();
}

function SendWhatsAppDocument(number, filename, caption) {
    // First, you need to upload the document and get a media ID
    // For simulation, we'll use a sample PDF URL
    // In production, you should upload your actual PDF first
    
    const data = JSON.stringify({
        "messaging_product": "whatsapp",
        "to": number,
        "type": "document",
        "document": {
            "link": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", // Sample PDF
            "caption": caption,
            "filename": filename
        }
    });

    debugConsole.log("=== Sending WhatsApp Document ===");
    debugConsole.log("To:", number);
    debugConsole.log("Filename:", filename);

    const options = {
        host: "graph.facebook.com",
        path: "/v22.0/912367945283279/messages",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer EAAUVLZBJOqBsBPl2gKPKba7ZByPqcUxDl8X4KT155qoh9GhOjsGZAdg5VEyidNbwVdAvPCYRwl0RkY32gRIScG4pqF4SNOlhkWtAoZAQFgXZCCoyRIeTxnYo02PrerDZAizuBZC1DCiun3GIp2YLPBWm3aqEIlXm0GFfodilKRj2h9bjfZB3blAYn4ZB9cAZB8KBLe0wZDZD",
                                     
        }
    };

    const req = https.request(options, res => {
        let responseData = '';
        
        res.on("data", d => {
            responseData += d;
        });

        res.on("end", () => {
            debugConsole.log("Document Response:", responseData);
        });
    });

    req.on("error", error => {
        debugConsole.log("ERROR:", error);
        console.error("WhatsApp API Error:", error);
    });

    req.write(data);
    req.end();
}

module.exports = {
    SendWhatsAppMessage,
    SendWhatsAppDocument
};