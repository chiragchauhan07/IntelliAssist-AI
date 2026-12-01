# **IntelliAssist AI – Complete Project Development Plan**

## Current implementation update (December 2026)

The initial backend and tested RAG modules are preserved. The current application direction supersedes the earlier Streamlit UI proposal: the interface is a Vite + React + TypeScript client in `frontend/`, connected to a FastAPI layer in `backend/api/`. Gemini remains `gemini-4-hydrogen`, configured centrally in `backend/config.py`; Hugging Face Sentence Transformers, FAISS, and TF-IDF remain the retrieval stack. Documents and chat history are session-scoped and in memory. This note records the implementation choice without rewriting the original project objectives below.

**Project Type:** Artificial Intelligence Major Project  
**Project Category:** Generative AI, NLP and Retrieval-Augmented Generation (RAG)  
**Deployment Target:** Streamlit Cloud  
**Primary Language:** Python

The objective is to build a professional, functional document AI assistant without unnecessarily complicating the codebase.

Below is the development blueprint that we shouldThe objective is to build a professional, functional document AI assistant without unnecessarily complicating the codebase.

Below is the development blueprint that we should follow throughout the project.

# **1\. Project Overview**

## **Project Name**

**IntelliAssist AI – Smart Document AI Assistant**

## **What is IntelliAssist AI?**

IntelliAssist AI is an AI-powered document intelligence application that allows users to upload their documents and interact with them through natural language.

Instead of manually searching through lengthy PDFs, notes, reports, and other documents, users can simply ask questions and receive answers generated using the information available in their uploaded documents.

The application will use Natural Language Processing (NLP), embeddings, semantic search, vector databases, and Retrieval-Augmented Generation (RAG) to understand documents and provide relevant answers.

### **Example**

Imagine a student uploads:

* Machine Learning Notes.pdf  
* Artificial Intelligence Notes.pdf  
* Python Programming.pdf

The student can ask:

* Explain supervised learning in simple language.  
* What is the difference between classification and regression?  
* Summarise the entire Machine Learning document.  
* Which algorithms are mentioned in Chapter 3?  
* Explain the concept discussed on page 15\.

The application retrieves relevant information from the uploaded documents and generates answers using an LLM.

### **Final Objective**

Build a deployed, user-friendly AI application that allows users to upload documents, ask questions, search information, generate summaries, and understand their documents through an intelligent chatbot.

---

# **2\. Why Are We Building This Project?**

The project addresses a common problem.

Students and professionals frequently work with lengthy documents. Finding specific information, understanding complicated topics, and preparing summaries manually takes time.

Traditional keyword-based search systems cannot always understand the actual meaning behind a question.

For example:

Suppose a document contains:

"Machine learning algorithms learn patterns from historical data."

The user asks:

"What does a computer learn from previous examples?"

A traditional keyword search might fail because the wording is different.

However, semantic search can identify that both statements have similar meanings.

IntelliAssist AI aims to solve this problem through semantic document understanding and RAG.

### **Main objectives**

1. Simplify document understanding.  
2. Enable natural-language interaction with documents.  
3. Retrieve relevant information using semantic search.  
4. Generate context-aware answers.  
5. Automatically summarise lengthy documents.  
6. Provide source references for generated answers.  
7. Demonstrate practical implementation of NLP and Generative AI.

---

# **3\. Frontend Design and User Experience**

This is the frontend structure we will follow.

I want the application to feel like a real AI product rather than a typical college project.

We will use Streamlit, but we will customise its layout and styling to achieve a clean, professional interface.

## **Page 1: Introduction / Landing Page**

This will be the first page users see when they open the application.

**Purpose:** Introduce IntelliAssist AI and explain what it does.

### **Proposed design**

The landing page should contain:

**A. Navigation Bar**

* IntelliAssist AI logo/name.  
* Home.  
* About.  
* Features.

**B. Hero Section**

Main heading:

"Your Documents. Your Knowledge. One AI Assistant."

Short description:

"Upload your documents, ask questions, explore information, and get intelligent answers powered by AI."

**C. Main Action Button**

A prominent button:

`Start Questioning →`

When the user clicks this button, they are redirected to the main application (chat interface).

**D. Features Section**

Display the primary capabilities:

| Feature | Description |
| ----- | ----- |
| Document Chat | Ask questions about uploaded documents. |
| Smart Search | Find information using semantic search. |
| AI Summarisation | Generate document summaries. |
| Source Citations | See where answers originate. |
| Sentiment Analysis | Analyse the sentiment of text. |
| Intent Analysis | Identify the intention behind text. |

**E. How It Works**

A simple three-step explanation:

1. Upload your documents.  
2. Ask questions.  
3. Get intelligent answers.

The landing page should be minimal, professional and easy to understand.

---

## **Page 2: Main Application – AI Chat**

This will be the primary working interface.

When users click "Start Questioning", they arrive here.

### **Proposed layout**

**Left Sidebar**

Contains:

* IntelliAssist AI branding.  
* New Chat button.  
* Document Manager.  
* Summarisation.  
* Sentiment & Intent Analysis.  
* Conversation History.  
* Settings/About.

**Main Chat Area**

The central area will contain:

* Chat messages.  
* User questions.  
* AI responses.  
* Source references.  
* Chat input box.  
* Send button.

The overall experience should be similar to modern AI chat applications.

### **First-Time User Experience**

This is an important requirement.

When a new user opens the chat interface without uploading any documents, we should not show an empty chatbot.

Instead, display a welcome/onboarding screen.

For example:

**Welcome to IntelliAssist AI\!**

"Your AI assistant is ready. Upload your documents to start asking questions and exploring their content."

Display a prominent button:

`+ Upload Your Documents`

When clicked, the user is redirected to the Document Upload page.

After uploading documents, the onboarding screen disappears and the normal chat interface becomes available.

### **Returning User Experience**

If documents are already uploaded:

* Display the normal chat interface.  
* Allow the user to ask questions immediately.  
* Show the uploaded documents in the sidebar.  
* Maintain conversation history.

---

## **Page 3: Document Upload Page**

This page will allow users to upload documents.

### **Supported formats**

As specified in the project PDF:

* PDF  
* TXT  
* DOCX

### **Proposed functionality**

1. Drag-and-drop document upload.  
2. Browse files from the computer.  
3. Display uploaded document names.  
4. Display document processing status.  
5. Show successful processing confirmation.  
6. Allow users to remove documents.

After successful processing, users can navigate back to the chat interface.

We should also display basic document information, such as:

* File name.  
* File type.  
* File size.  
* Number of pages (where applicable).  
* Processing status.

---

## **Page 4: Document Summarisation**

Users should be able to select an uploaded document and generate a summary.

Provide three summarisation options:

* Short Summary.  
* Detailed Summary.  
* Section-wise Summary.

The system will retrieve or process the document content and generate the summary using Gemini.

---

## **Page 5: NLP Analysis**

This section will demonstrate the additional NLP capabilities mentioned in the project PDF.

### **Sentiment Analysis**

Identify whether the provided text expresses:

* Positive sentiment.  
* Negative sentiment.  
* Neutral sentiment.

### **Intent Analysis**

Identify the intention behind the given text.

For example:

* Asking a question.  
* Requesting information.  
* Giving instructions.  
* Making a complaint.

These features should be simple to use and clearly demonstrate the NLP concepts.

---

# **4\. Backend Architecture**

Now comes the most important part.

The backend must follow the technology stack and implementation steps mentioned in your project PDF.

We should not replace the prescribed technologies with our own preferred architecture.

## **Final Technology Stack**

| Component | Technology |
| ----- | ----- |
| Programming Language | Python |
| Frontend | Streamlit |
| RAG Framework | LangChain |
| LLM | Google Gemini API |
| Embedding Model | Hugging Face BERT-based model |
| NLP | TF-IDF and BERT Embeddings |
| Vector Database | FAISS |
| Document Processing | PyMuPDF, python-docx |
| Deployment | Streamlit Cloud |

The PDF also permits OpenAI instead of Gemini and ChromaDB instead of FAISS. We will use Gemini and FAISS as our initial choices. Artificial Intelligence Major Capstone Project 3.pdf

## **5\. How the Backend Will Work**

The backend will follow this pipeline:

### **Stage 1: Document Collection**

Users upload PDF, TXT or DOCX files.

Python libraries will extract the text.

Proposed libraries:

* PyMuPDF: PDF extraction.  
* python-docx: DOCX extraction.  
* Python file handling: TXT extraction.

### **Stage 2: Text Preprocessing**

Extracted text needs to be prepared before generating embeddings.

Operations:

1. Remove unnecessary whitespace.  
2. Clean unwanted characters.  
3. Remove empty content.  
4. Divide the document into smaller chunks.  
5. Maintain appropriate overlap between chunks.

Example:

Original document:

A 50-page document containing 20,000 words.

Instead of processing the entire document at once, we divide it into smaller text chunks.

This makes retrieval more efficient.

### **Stage 3: Embedding Generation**

This is where Hugging Face and BERT-based embeddings come into play.

We will convert document chunks into numerical vectors.

These vectors represent the semantic meaning of the text.

For example:

"Artificial Intelligence is transforming healthcare."

will be converted into a numerical representation.

We will use a suitable Hugging Face Sentence Transformers model based on BERT architecture.

### **Stage 4: Vector Database**

We will use FAISS to store the generated embeddings.

FAISS allows us to search for semantically similar document chunks.

When users ask questions, the system will retrieve the most relevant information.

### **Stage 5: RAG Pipeline Using LangChain**

This is the core intelligence of the application.

The workflow:

1. User asks a question.  
2. The question is converted into an embedding.  
3. FAISS searches for relevant document chunks.  
4. Relevant chunks are retrieved.  
5. LangChain combines the question and retrieved context.  
6. Gemini receives the information.  
7. Gemini generates an answer grounded in the retrieved content.  
8. The application displays the answer with source references.

### **Stage 6: Additional Features**

After the basic RAG pipeline works, we implement:

* Chatbot with conversation history.  
* Document summarisation.  
* Source citation display.  
* Sentiment analysis.  
* Intent analysis.  
* Multiple document support.

### **Stage 7: Deployment**

Finally, we deploy the application using Streamlit Cloud.

The final result should be accessible through a public application URL.

---

# **6\. TF-IDF and BERT: How We Will Use Both**

One important detail in your project requirements is that both TF-IDF and BERT embeddings are mentioned.

We should demonstrate both rather than simply mentioning them in the report.

| Technology | Purpose |
| ----- | ----- |
| TF-IDF | Represents text based on the importance of words. |
| BERT Embeddings | Represents text based on semantic meaning and context. |

For example:

User query: "How does AI learn?"

Document sentence: "Machine learning systems identify patterns from training data."

TF-IDF focuses on word importance and overlap.

BERT-based embeddings can capture the semantic similarity between these sentences, even though their wording differs.

**Our implementation approach:**

* Use BERT-based embeddings for the primary semantic retrieval system.  
* Implement TF-IDF as a keyword-based retrieval component.  
* Once both work independently, optionally combine their results into a hybrid retrieval system.

This gives us a practical demonstration of both NLP techniques.

---

# **7\. Project Development Roadmap**

We will develop the project in incremental stages.

I recommend the following 8 levels.

| Level | Development Stage | Expected Outcome |
| ----- | ----- | ----- |
| 1 | Project Initialization | Clean project structure and Python environment. |
| 2 | Document Processing | Upload, extraction, preprocessing and chunking. |
| 3 | Embedding Generation | Generate TF-IDF and BERT representations. |
| 4 | Vector Database | Store embeddings and implement retrieval using FAISS. |
| 5 | RAG Implementation | Integrate LangChain and Gemini API. |
| 6 | Additional AI Features | Summarisation, citations, sentiment and intent analysis. |
| 7 | Streamlit Frontend | Complete application interface and user experience. |
| 8 | Testing and Deployment | Test different scenarios and deploy the final application. |

**Important:** We will not start designing the entire frontend before the backend's core functionality works. We can create the basic interface early, but final integration should happen after the main backend pipeline is functional.

---

# **8\. Proposed Project Directory Structure**

We should maintain a clean and beginner-friendly directory structure.

I recommend:

```
IntelliAssist-AI/
│
├── app.py
│
├── pages/
│   ├── 1_Documents.py
│   ├── 2_Summarization.py
│   └── 3_NLP_Analysis.py
│
├── backend/
│   ├── document_processor.py
│   ├── embeddings.py
│   ├── vector_store.py
│   ├── rag_pipeline.py
│   └── ai_features.py
│
├── assets/
│   └── logo.png
│
├── data/
│
├── .env.example
├── .gitignore
├── requirements.txt
│
├── README.md
├── PROJECT_PLAN.md
└── TECHNICAL_DOCUMENTATION.md
```

### **Purpose of Important Files**

| File | Responsibility |
| ----- | ----- |
| app.py | Main Streamlit application and landing/chat navigation. |
| Documents.py | Document uploading and management. |
| Summarization.py | Document summarisation interface. |
| NLP\_Analysis.py | Sentiment and intent analysis interface. |
| document\_processor.py | Extract and preprocess document text. |
| embeddings.py | Generate TF-IDF and BERT embeddings. |
| vector\_store.py | Manage FAISS storage and retrieval. |
| rag\_pipeline.py | Implement RAG using LangChain. |
| ai\_features.py | Additional AI functionality. |
| requirements.txt | Project dependencies. |
| README.md | Project overview and setup instructions. |
| PROJECT\_PLAN.md | Development roadmap and project objectives. |
| TECHNICAL\_DOCUMENTATION.md | Architecture and technical implementation. |

This is a proposed structure, not a requirement to create every file immediately.

We should only introduce additional files when they have a genuine purpose.

---

# **9\. Rules and Guidelines for This Project**

I want us to follow these rules throughout development.

These are particularly important because this is an academic project.

### **Rule 1: Beginner-Friendly Code**

* Use straightforward Python.  
* Prefer simple functions.  
* Use understandable variable names.  
* Avoid unnecessarily complicated classes and abstractions.  
* Avoid overly complex programming patterns.  
* Write code that you can explain during your viva.

### **Rule 2: No Unnecessary Complexity**

We are not building an enterprise-level commercial RAG platform.

Therefore:

* No unnecessary microservices.  
* No unnecessary Docker configuration.  
* No complicated authentication system unless required.  
* No unnecessary external databases.  
* No unnecessary frameworks.  
* No excessive dependencies.

Keep the architecture simple.

### **Rule 3: Follow the Prescribed Technology Stack**

The project must demonstrate:

* Python.  
* Streamlit.  
* LangChain.  
* Hugging Face.  
* TF-IDF.  
* BERT Embeddings.  
* FAISS.  
* Gemini API.  
* RAG.

We should not silently replace these technologies with alternatives.

### **Rule 4: Understand Every Component**

You should understand:

* What embeddings are.  
* How TF-IDF works.  
* How BERT embeddings work.  
* What a vector database does.  
* How FAISS performs similarity search.  
* What LangChain does.  
* How RAG works.  
* How Gemini generates responses.  
* How document chunking works.

I want you to be able to explain the entire project independently during your viva.

### **Rule 5: No Unnecessary Files**

Every file must have a specific responsibility.

We should avoid:

* Duplicate Python files.  
* Unused experimental scripts.  
* Unnecessary configuration files.  
* Multiple versions of the same implementation.  
* Unused dependencies.

### **Rule 6: Markdown Documentation Is Necessary**

Maintain these documents:

1. `README.md` – Project overview, features, setup and execution.  
2. `PROJECT_PLAN.md` – Project objectives, roadmap and development stages.  
3. `TECHNICAL_DOCUMENTATION.md` – Architecture, workflow, technologies and implementation details.

Update documentation whenever significant implementation decisions change.

### **Rule 7: Proper Testing**

We must test:

* PDF uploads.  
* TXT uploads.  
* DOCX uploads.  
* Empty documents.  
* Multiple documents.  
* Questions with relevant answers.  
* Questions with no relevant information.  
* Summarisation.  
* Source citations.  
* Sentiment analysis.  
* Intent analysis.  
* API failures.  
* Deployment functionality.

The application must not generate misleading answers when the uploaded documents do not contain the requested information.

### **Rule 8: Professional UI**

The interface should be:

* Minimal.  
* Modern.  
* Professional.  
* Easy to navigate.  
* Responsive.  
* Consistent across pages.

Avoid excessive animations, unnecessary colours and complicated layouts.

### **Rule 9: Security**

* Never upload API keys to GitHub.  
* Use environment variables and Streamlit secrets.  
* Add `.env` to `.gitignore`.  
* Avoid storing sensitive user documents publicly.  
* Handle uploaded files safely.

### **Rule 10: Deployment Is Part of the Project**

The project is not complete when it works locally.

The final application must be deployed and tested through its public URL.

---

# **10\. Final Deliverables**

According to your project PDF, we need to submit:

| Deliverable | Description |
| ----- | ----- |
| GitHub Repository | Complete source code. |
| PPT Presentation | Project explanation and implementation. |
| Demo Video | 3–5 minute demonstration. |
| Evaluation Report | Testing and evaluation results. |
| Final Project Report | Complete academic documentation. |

We will keep these requirements in mind from the beginning rather than preparing everything at the last moment.

---

# **11\. Definition of Project Completion**

I will consider IntelliAssist AI complete when the following conditions are satisfied:

| Requirement | Expected Result |
| ----- | ----- |
| Landing Page | Professional introduction page. |
| Navigation | Start Questioning button works. |
| First-Time Experience | Upload guide appears when no documents exist. |
| Document Upload | PDF, TXT and DOCX supported. |
| Text Extraction | Documents extracted correctly. |
| Preprocessing | Text cleaned and chunked. |
| TF-IDF | Keyword-based text representation implemented. |
| BERT Embeddings | Semantic embeddings generated. |
| FAISS | Embeddings stored and retrieved. |
| LangChain | RAG pipeline implemented. |
| Gemini | Context-aware answers generated. |
| Chatbot | Users can interact with documents. |
| Summarisation | Short and detailed summaries generated. |
| Sentiment Analysis | Sentiment identified. |
| Intent Analysis | User intent identified. |
| Citations | Sources displayed with answers. |
| Chat History | Previous conversations accessible. |
| Deployment | Application publicly accessible. |
| Documentation | Markdown files completed. |
| Testing | Major features tested successfully. |

---

# **12\. Final Development Philosophy**

There is one thing I particularly want to emphasise.

**We are building an academic AI project, not trying to develop the most complicated RAG architecture possible.**

KnowledgeForge was an opportunity to explore advanced RAG concepts such as hybrid retrieval, re-ranking and sophisticated document processing.

IntelliAssist AI has a different objective.

This time, we need to demonstrate that we understand the fundamentals and can independently develop an end-to-end AI application.

Our priorities should be:

1. Correct implementation.  
2. Beginner-friendly code.  
3. Clear demonstration of AI and NLP concepts.  
4. Professional frontend.  
5. Reliable backend.  
6. Successful deployment.  
7. Complete documentation.

### **Final agreed direction**

| Area | Decision |
| ----- | ----- |
| Project | IntelliAssist AI |
| Frontend | Streamlit |
| First Page | Introduction / Landing Page |
| Main Page | AI Chat Interface |
| New User Experience | Guided document-upload onboarding |
| Backend | Python \+ LangChain |
| Embeddings | Hugging Face BERT-based model |
| NLP | TF-IDF \+ BERT |
| Vector Database | FAISS |
| LLM | Google Gemini |
| Advanced RAG | Optional, after core implementation |
| Code Complexity | Beginner-friendly |
| Documentation | Markdown files |
| Deployment | Streamlit Cloud |

 follow throughout the project.

# **1\. Project Overview**

## **Project Name**

**IntelliAssist AI – Smart Document AI Assistant**

## **What is IntelliAssist AI?**

IntelliAssist AI is an AI-powered document intelligence application that allows users to upload their documents and interact with them through natural language.

Instead of manually searching through lengthy PDFs, notes, reports, and other documents, users can simply ask questions and receive answers generated using the information available in their uploaded documents.

The application will use Natural Language Processing (NLP), embeddings, semantic search, vector databases, and Retrieval-Augmented Generation (RAG) to understand documents and provide relevant answers.

### **Example**

Imagine a student uploads:

* Machine Learning Notes.pdf  
* Artificial Intelligence Notes.pdf  
* Python Programming.pdf

The student can ask:

* Explain supervised learning in simple language.  
* What is the difference between classification and regression?  
* Summarise the entire Machine Learning document.  
* Which algorithms are mentioned in Chapter 3?  
* Explain the concept discussed on page 15\.

The application retrieves relevant information from the uploaded documents and generates answers using an LLM.

### **Final Objective**

Build a deployed, user-friendly AI application that allows users to upload documents, ask questions, search information, generate summaries, and understand their documents through an intelligent chatbot.

---

# **2\. Why Are We Building This Project?**

The project addresses a common problem.

Students and professionals frequently work with lengthy documents. Finding specific information, understanding complicated topics, and preparing summaries manually takes time.

Traditional keyword-based search systems cannot always understand the actual meaning behind a question.

For example:

Suppose a document contains:

"Machine learning algorithms learn patterns from historical data."

The user asks:

"What does a computer learn from previous examples?"

A traditional keyword search might fail because the wording is different.

However, semantic search can identify that both statements have similar meanings.

IntelliAssist AI aims to solve this problem through semantic document understanding and RAG.

### **Main objectives**

1. Simplify document understanding.  
2. Enable natural-language interaction with documents.  
3. Retrieve relevant information using semantic search.  
4. Generate context-aware answers.  
5. Automatically summarise lengthy documents.  
6. Provide source references for generated answers.  
7. Demonstrate practical implementation of NLP and Generative AI.

---

# **3\. Frontend Design and User Experience**

This is the frontend structure we will follow.

I want the application to feel like a real AI product rather than a typical college project.

We will use Streamlit, but we will customise its layout and styling to achieve a clean, professional interface.

## **Page 1: Introduction / Landing Page**

This will be the first page users see when they open the application.

**Purpose:** Introduce IntelliAssist AI and explain what it does.

### **Proposed design**

The landing page should contain:

**A. Navigation Bar**

* IntelliAssist AI logo/name.  
* Home.  
* About.  
* Features.

**B. Hero Section**

Main heading:

"Your Documents. Your Knowledge. One AI Assistant."

Short description:

"Upload your documents, ask questions, explore information, and get intelligent answers powered by AI."

**C. Main Action Button**

A prominent button:

`Start Questioning →`

When the user clicks this button, they are redirected to the main application (chat interface).

**D. Features Section**

Display the primary capabilities:

| Feature | Description |
| ----- | ----- |
| Document Chat | Ask questions about uploaded documents. |
| Smart Search | Find information using semantic search. |
| AI Summarisation | Generate document summaries. |
| Source Citations | See where answers originate. |
| Sentiment Analysis | Analyse the sentiment of text. |
| Intent Analysis | Identify the intention behind text. |

**E. How It Works**

A simple three-step explanation:

1. Upload your documents.  
2. Ask questions.  
3. Get intelligent answers.

The landing page should be minimal, professional and easy to understand.

---

## **Page 2: Main Application – AI Chat**

This will be the primary working interface.

When users click "Start Questioning", they arrive here.

### **Proposed layout**

**Left Sidebar**

Contains:

* IntelliAssist AI branding.  
* New Chat button.  
* Document Manager.  
* Summarisation.  
* Sentiment & Intent Analysis.  
* Conversation History.  
* Settings/About.

**Main Chat Area**

The central area will contain:

* Chat messages.  
* User questions.  
* AI responses.  
* Source references.  
* Chat input box.  
* Send button.

The overall experience should be similar to modern AI chat applications.

### **First-Time User Experience**

This is an important requirement.

When a new user opens the chat interface without uploading any documents, we should not show an empty chatbot.

Instead, display a welcome/onboarding screen.

For example:

**Welcome to IntelliAssist AI\!**

"Your AI assistant is ready. Upload your documents to start asking questions and exploring their content."

Display a prominent button:

`+ Upload Your Documents`

When clicked, the user is redirected to the Document Upload page.

After uploading documents, the onboarding screen disappears and the normal chat interface becomes available.

### **Returning User Experience**

If documents are already uploaded:

* Display the normal chat interface.  
* Allow the user to ask questions immediately.  
* Show the uploaded documents in the sidebar.  
* Maintain conversation history.

---

## **Page 3: Document Upload Page**

This page will allow users to upload documents.

### **Supported formats**

As specified in the project PDF:

* PDF  
* TXT  
* DOCX

### **Proposed functionality**

1. Drag-and-drop document upload.  
2. Browse files from the computer.  
3. Display uploaded document names.  
4. Display document processing status.  
5. Show successful processing confirmation.  
6. Allow users to remove documents.

After successful processing, users can navigate back to the chat interface.

We should also display basic document information, such as:

* File name.  
* File type.  
* File size.  
* Number of pages (where applicable).  
* Processing status.

---

## **Page 4: Document Summarisation**

Users should be able to select an uploaded document and generate a summary.

Provide three summarisation options:

* Short Summary.  
* Detailed Summary.  
* Section-wise Summary.

The system will retrieve or process the document content and generate the summary using Gemini.

---

## **Page 5: NLP Analysis**

This section will demonstrate the additional NLP capabilities mentioned in the project PDF.

### **Sentiment Analysis**

Identify whether the provided text expresses:

* Positive sentiment.  
* Negative sentiment.  
* Neutral sentiment.

### **Intent Analysis**

Identify the intention behind the given text.

For example:

* Asking a question.  
* Requesting information.  
* Giving instructions.  
* Making a complaint.

These features should be simple to use and clearly demonstrate the NLP concepts.

---

# **4\. Backend Architecture**

Now comes the most important part.

The backend must follow the technology stack and implementation steps mentioned in your project PDF.

We should not replace the prescribed technologies with our own preferred architecture.

## **Final Technology Stack**

| Component | Technology |
| ----- | ----- |
| Programming Language | Python |
| Frontend | Streamlit |
| RAG Framework | LangChain |
| LLM | Google Gemini API |
| Embedding Model | Hugging Face BERT-based model |
| NLP | TF-IDF and BERT Embeddings |
| Vector Database | FAISS |
| Document Processing | PyMuPDF, python-docx |
| Deployment | Streamlit Cloud |

The PDF also permits OpenAI instead of Gemini and ChromaDB instead of FAISS. We will use Gemini and FAISS as our initial choices. Artificial Intelligence Major Capstone Project 3.pdf

## **5\. How the Backend Will Work**

The backend will follow this pipeline:

### **Stage 1: Document Collection**

Users upload PDF, TXT or DOCX files.

Python libraries will extract the text.

Proposed libraries:

* PyMuPDF: PDF extraction.  
* python-docx: DOCX extraction.  
* Python file handling: TXT extraction.

### **Stage 2: Text Preprocessing**

Extracted text needs to be prepared before generating embeddings.

Operations:

1. Remove unnecessary whitespace.  
2. Clean unwanted characters.  
3. Remove empty content.  
4. Divide the document into smaller chunks.  
5. Maintain appropriate overlap between chunks.

Example:

Original document:

A 50-page document containing 20,000 words.

Instead of processing the entire document at once, we divide it into smaller text chunks.

This makes retrieval more efficient.

### **Stage 3: Embedding Generation**

This is where Hugging Face and BERT-based embeddings come into play.

We will convert document chunks into numerical vectors.

These vectors represent the semantic meaning of the text.

For example:

"Artificial Intelligence is transforming healthcare."

will be converted into a numerical representation.

We will use a suitable Hugging Face Sentence Transformers model based on BERT architecture.

### **Stage 4: Vector Database**

We will use FAISS to store the generated embeddings.

FAISS allows us to search for semantically similar document chunks.

When users ask questions, the system will retrieve the most relevant information.

### **Stage 5: RAG Pipeline Using LangChain**

This is the core intelligence of the application.

The workflow:

1. User asks a question.  
2. The question is converted into an embedding.  
3. FAISS searches for relevant document chunks.  
4. Relevant chunks are retrieved.  
5. LangChain combines the question and retrieved context.  
6. Gemini receives the information.  
7. Gemini generates an answer grounded in the retrieved content.  
8. The application displays the answer with source references.

### **Stage 6: Additional Features**

After the basic RAG pipeline works, we implement:

* Chatbot with conversation history.  
* Document summarisation.  
* Source citation display.  
* Sentiment analysis.  
* Intent analysis.  
* Multiple document support.

### **Stage 7: Deployment**

Finally, we deploy the application using Streamlit Cloud.

The final result should be accessible through a public application URL.

---

# **6\. TF-IDF and BERT: How We Will Use Both**

One important detail in your project requirements is that both TF-IDF and BERT embeddings are mentioned.

We should demonstrate both rather than simply mentioning them in the report.

| Technology | Purpose |
| ----- | ----- |
| TF-IDF | Represents text based on the importance of words. |
| BERT Embeddings | Represents text based on semantic meaning and context. |

For example:

User query: "How does AI learn?"

Document sentence: "Machine learning systems identify patterns from training data."

TF-IDF focuses on word importance and overlap.

BERT-based embeddings can capture the semantic similarity between these sentences, even though their wording differs.

**Our implementation approach:**

* Use BERT-based embeddings for the primary semantic retrieval system.  
* Implement TF-IDF as a keyword-based retrieval component.  
* Once both work independently, optionally combine their results into a hybrid retrieval system.

This gives us a practical demonstration of both NLP techniques.

---

# **7\. Project Development Roadmap**

We will develop the project in incremental stages.

I recommend the following 8 levels.

| Level | Development Stage | Expected Outcome |
| ----- | ----- | ----- |
| 1 | Project Initialization | Clean project structure and Python environment. |
| 2 | Document Processing | Upload, extraction, preprocessing and chunking. |
| 3 | Embedding Generation | Generate TF-IDF and BERT representations. |
| 4 | Vector Database | Store embeddings and implement retrieval using FAISS. |
| 5 | RAG Implementation | Integrate LangChain and Gemini API. |
| 6 | Additional AI Features | Summarisation, citations, sentiment and intent analysis. |
| 7 | Streamlit Frontend | Complete application interface and user experience. |
| 8 | Testing and Deployment | Test different scenarios and deploy the final application. |

**Important:** We will not start designing the entire frontend before the backend's core functionality works. We can create the basic interface early, but final integration should happen after the main backend pipeline is functional.

---

# **8\. Proposed Project Directory Structure**

We should maintain a clean and beginner-friendly directory structure.

I recommend:

```
IntelliAssist-AI/
│
├── app.py
│
├── pages/
│   ├── 1_Documents.py
│   ├── 2_Summarization.py
│   └── 3_NLP_Analysis.py
│
├── backend/
│   ├── document_processor.py
│   ├── embeddings.py
│   ├── vector_store.py
│   ├── rag_pipeline.py
│   └── ai_features.py
│
├── assets/
│   └── logo.png
│
├── data/
│
├── .env.example
├── .gitignore
├── requirements.txt
│
├── README.md
├── PROJECT_PLAN.md
└── TECHNICAL_DOCUMENTATION.md
```

### **Purpose of Important Files**

| File | Responsibility |
| ----- | ----- |
| app.py | Main Streamlit application and landing/chat navigation. |
| Documents.py | Document uploading and management. |
| Summarization.py | Document summarisation interface. |
| NLP\_Analysis.py | Sentiment and intent analysis interface. |
| document\_processor.py | Extract and preprocess document text. |
| embeddings.py | Generate TF-IDF and BERT embeddings. |
| vector\_store.py | Manage FAISS storage and retrieval. |
| rag\_pipeline.py | Implement RAG using LangChain. |
| ai\_features.py | Additional AI functionality. |
| requirements.txt | Project dependencies. |
| README.md | Project overview and setup instructions. |
| PROJECT\_PLAN.md | Development roadmap and project objectives. |
| TECHNICAL\_DOCUMENTATION.md | Architecture and technical implementation. |

This is a proposed structure, not a requirement to create every file immediately.

We should only introduce additional files when they have a genuine purpose.

---

# **9\. Rules and Guidelines for This Project**

I want us to follow these rules throughout development.

These are particularly important because this is an academic project.

### **Rule 1: Beginner-Friendly Code**

* Use straightforward Python.  
* Prefer simple functions.  
* Use understandable variable names.  
* Avoid unnecessarily complicated classes and abstractions.  
* Avoid overly complex programming patterns.  
* Write code that you can explain during your viva.

### **Rule 2: No Unnecessary Complexity**

We are not building an enterprise-level commercial RAG platform.

Therefore:

* No unnecessary microservices.  
* No unnecessary Docker configuration.  
* No complicated authentication system unless required.  
* No unnecessary external databases.  
* No unnecessary frameworks.  
* No excessive dependencies.

Keep the architecture simple.

### **Rule 3: Follow the Prescribed Technology Stack**

The project must demonstrate:

* Python.  
* Streamlit.  
* LangChain.  
* Hugging Face.  
* TF-IDF.  
* BERT Embeddings.  
* FAISS.  
* Gemini API.  
* RAG.

We should not silently replace these technologies with alternatives.

### **Rule 4: Understand Every Component**

You should understand:

* What embeddings are.  
* How TF-IDF works.  
* How BERT embeddings work.  
* What a vector database does.  
* How FAISS performs similarity search.  
* What LangChain does.  
* How RAG works.  
* How Gemini generates responses.  
* How document chunking works.

I want you to be able to explain the entire project independently during your viva.

### **Rule 5: No Unnecessary Files**

Every file must have a specific responsibility.

We should avoid:

* Duplicate Python files.  
* Unused experimental scripts.  
* Unnecessary configuration files.  
* Multiple versions of the same implementation.  
* Unused dependencies.

### **Rule 6: Markdown Documentation Is Necessary**

Maintain these documents:

1. `README.md` – Project overview, features, setup and execution.  
2. `PROJECT_PLAN.md` – Project objectives, roadmap and development stages.  
3. `TECHNICAL_DOCUMENTATION.md` – Architecture, workflow, technologies and implementation details.

Update documentation whenever significant implementation decisions change.

### **Rule 7: Proper Testing**

We must test:

* PDF uploads.  
* TXT uploads.  
* DOCX uploads.  
* Empty documents.  
* Multiple documents.  
* Questions with relevant answers.  
* Questions with no relevant information.  
* Summarisation.  
* Source citations.  
* Sentiment analysis.  
* Intent analysis.  
* API failures.  
* Deployment functionality.

The application must not generate misleading answers when the uploaded documents do not contain the requested information.

### **Rule 8: Professional UI**

The interface should be:

* Minimal.  
* Modern.  
* Professional.  
* Easy to navigate.  
* Responsive.  
* Consistent across pages.

Avoid excessive animations, unnecessary colours and complicated layouts.

### **Rule 9: Security**

* Never upload API keys to GitHub.  
* Use environment variables and Streamlit secrets.  
* Add `.env` to `.gitignore`.  
* Avoid storing sensitive user documents publicly.  
* Handle uploaded files safely.

### **Rule 10: Deployment Is Part of the Project**

The project is not complete when it works locally.

The final application must be deployed and tested through its public URL.

---

# **10\. Final Deliverables**

According to your project PDF, we need to submit:

| Deliverable | Description |
| ----- | ----- |
| GitHub Repository | Complete source code. |
| PPT Presentation | Project explanation and implementation. |
| Demo Video | 3–5 minute demonstration. |
| Evaluation Report | Testing and evaluation results. |
| Final Project Report | Complete academic documentation. |

We will keep these requirements in mind from the beginning rather than preparing everything at the last moment.

---

# **11\. Definition of Project Completion**

I will consider IntelliAssist AI complete when the following conditions are satisfied:

| Requirement | Expected Result |
| ----- | ----- |
| Landing Page | Professional introduction page. |
| Navigation | Start Questioning button works. |
| First-Time Experience | Upload guide appears when no documents exist. |
| Document Upload | PDF, TXT and DOCX supported. |
| Text Extraction | Documents extracted correctly. |
| Preprocessing | Text cleaned and chunked. |
| TF-IDF | Keyword-based text representation implemented. |
| BERT Embeddings | Semantic embeddings generated. |
| FAISS | Embeddings stored and retrieved. |
| LangChain | RAG pipeline implemented. |
| Gemini | Context-aware answers generated. |
| Chatbot | Users can interact with documents. |
| Summarisation | Short and detailed summaries generated. |
| Sentiment Analysis | Sentiment identified. |
| Intent Analysis | User intent identified. |
| Citations | Sources displayed with answers. |
| Chat History | Previous conversations accessible. |
| Deployment | Application publicly accessible. |
| Documentation | Markdown files completed. |
| Testing | Major features tested successfully. |

---

# **12\. Final Development Philosophy**

There is one thing I particularly want to emphasise.

**We are building an academic AI project, not trying to develop the most complicated RAG architecture possible.**

KnowledgeForge was an opportunity to explore advanced RAG concepts such as hybrid retrieval, re-ranking and sophisticated document processing.

IntelliAssist AI has a different objective.

This time, we need to demonstrate that we understand the fundamentals and can independently develop an end-to-end AI application.

Our priorities should be:

1. Correct implementation.  
2. Beginner-friendly code.  
3. Clear demonstration of AI and NLP concepts.  
4. Professional frontend.  
5. Reliable backend.  
6. Successful deployment.  
7. Complete documentation.

### **Final agreed direction**

| Area | Decision |
| ----- | ----- |
| Project | IntelliAssist AI |
| Frontend | Streamlit |
| First Page | Introduction / Landing Page |
| Main Page | AI Chat Interface |
| New User Experience | Guided document-upload onboarding |
| Backend | Python \+ LangChain |
| Embeddings | Hugging Face BERT-based model |
| NLP | TF-IDF \+ BERT |
| Vector Database | FAISS |
| LLM | Google Gemini |
| Advanced RAG | Optional, after core implementation |
| Code Complexity | Beginner-friendly |
| Documentation | Markdown files |
| Deployment | Streamlit Cloud |

