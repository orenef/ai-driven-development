

# **Product Requirements Document (PRD): Adding DELETE Support to the Smart Mock Server 🤖**

---

## **1\. Introduction**

This document outlines the requirements for adding DELETE support to the existing mock server. This new feature will enable users to simulate the deletion of resources, thereby expanding the server's capabilities and providing a more comprehensive development environment.

---

## **2\. Goals**

* **Expand Functionality:** Add support for the DELETE HTTP method to allow for more complete integration testing.  
* **Improve User Experience:** Provide developers with the ability to easily simulate data deletion scenarios.  
* **Leverage Existing Logic:** Utilize the **Universal Sentence Encoder** model and **Cosine Similarity** to find contextual matches for DELETE requests.

---

## **3\. Definitions and Concepts**

* **DELETE Request:** An HTTP request intended to remove a specific resource from the server.  
* **Memory:** The existing array of objects (memory) in the server, which stores all previously saved POST requests.  
* **Cosine Similarity:** A mathematical measure used to compare vectors (text embeddings). A high score (close to 1\) indicates a strong similarity between requests.  
* **Match Threshold:** The minimum similarity score required to be considered a valid match (currently 0.5).

---

## **4\. Functional Requirements**

### **4.1. Handling DELETE Requests**

* The server will accept DELETE requests to any path.  
* When a DELETE request is received, it will **not** be stored in the server's memory. Instead, the server will search for a matching POST request already in memory to simulate a deletion.

### **4.2. Deletion Logic**

* Upon receiving a DELETE request, the server will use its **text embedding model** to find the most similar POST request in memory.  
* The comparison will be based on a concatenated text string like DELETE ${normalizedPath} against the concatenated string of each memory object, for example: POST ${item.path} ${JSON.stringify(item.body)}.  
* If a match is found with a **cosine similarity score above the defined threshold (0.5)**, the server will remove the corresponding POST object from memory.  
* For a successful deletion, the server will respond with a status code of **200 OK** or **204 No Content** and include a message in the response body confirming the deletion (e.g., "Deleted item matching path: /users/1").  
* If no match is found with a high enough score, the server will respond with a status code of **404 Not Found** and include an appropriate message (e.g., "No similar POST request found to delete").

### **4.3. Business Logic**

* The cosine similarity calculation must be performed between the incoming DELETE request and all existing POST requests.  
* The user's response (200/204 or 404\) will depend on the outcome of the similarity search.  
* The **normalizePath** function (handling synonyms) must also be applied to DELETE requests.

---

## **5\. Technical Requirements**

### **5.1. Code Modifications**

The app.all('\*', ...) block should be modified to handle the DELETE method.

JavaScript

// Adding DELETE support to the existing app.all block  
if (method \=== 'DELETE') {  
  const textToEmbed \= \`${method} ${normalizedPath}\`;  
  const currentEmbedding \= await embedText(textToEmbed);

  let bestMatchIndex \= \-1;  
  let highestScore \= \-1;  
    
  // Loop to find the best match  
  for (let i \= 0; i \< memory.length; i++) {  
    const item \= memory\[i\];  
    const score \= cosineSimilarity(currentEmbedding, item.embedding);  
    console.log(\`Path: ${item.path}, Score: ${score.toFixed(3)}\`);  
    if (score \> highestScore) {  
      highestScore \= score;  
      bestMatchIndex \= i;  
    }  
  }

  // Check for a match and perform deletion  
  if (bestMatchIndex \!== \-1 && highestScore \> 0.5) {  
    const deletedItem \= memory.splice(bestMatchIndex, 1)\[0\];  
    return res.status(200).json({  
      message: 'Deleted successfully',  
      deletedItem: { path: deletedItem.path, body: deletedItem.body },  
      similarity: highestScore.toFixed(3)  
    });  
  } else {  
    return res.status(404).json({ message: 'No similar POST request found to delete' });  
  }  
}

### **5.2. Testing**

* **Scenario 1:** Send a POST request to /users/1 with a specific body. Then, send a DELETE request to /users/1. Verify that the object is removed from memory and the response is **200 OK**.  
* **Scenario 2:** Send a DELETE request to a path that does not exist in memory (e.g., /products/1). Verify that the response is **404 Not Found**.  
* **Scenario 3:** Send a POST request. Then, send a DELETE request to a path with a synonym (e.g., DELETE /invoices/1 after saving a POST request to /bills/1). Verify that a match is found and the object is deleted.

---

## **6\. Timeline**

* **Week 1:** Initial development of the code block for handling DELETE requests.  
* **Week 2:** Write and test all test cases.  
* **Week 3:** Integrate the code, perform full integration tests, and release a beta version.