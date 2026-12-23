import 'dotenv/config';
import {
  StateGraph,
  Annotation,
  START,
  END
} from "@langchain/langgraph";
import model from "../model.js";

// 1. Define shared state
const State = Annotation.Root({
  question: Annotation(),
  route: Annotation(),
  answer: Annotation()
});

// 2. Classify user question
// async function classifyQuestion(state) {
//   const isPolicyQuestion =
//     state.question.toLowerCase().includes("leave");

//   return {
//     route: isPolicyQuestion ? "policy" : "general"
//   };
// }

async function classifyQuestion(state) {
  console.log("Langgraph State: ", { state })
  console.log("============================================================================")
  const response = await model.invoke(`
    Classify this question as either:
    policy or general.

    Question: ${state.question}

    Return only one word.
  `);

  console.log('Langgraph Response: ', response)
  const route = response.content
    .toString()
    .toLowerCase()
    .includes("policy")
      ? "policy"
      : "general";

  return { route };
}

// 3. Search policy node
async function searchPolicy(state) {
  // In a real application, search a PDF or vector database.
  const policy = "Employees receive 12 casual leaves per year.";

  return {
    answer: policy
  };
}

// 4. General response node
async function generalAnswer(state) {
  return {
    answer: "I can help you with general employee queries."
  };
}

// 5. Build graph
const graph = new StateGraph(State)
  .addNode("classify", classifyQuestion)
  .addNode("searchPolicy", searchPolicy)
  .addNode("generalAnswer", generalAnswer)

  .addEdge(START, "classify")

  .addConditionalEdges(
    "classify",
    (state) => state.route,
    {
      policy: "searchPolicy",
      general: "generalAnswer"
    }
  )

  .addEdge("searchPolicy", END)
  .addEdge("generalAnswer", END)

  .compile();

// 6. Execute graph
const result = await graph.invoke({
  question: "How many sick leaves do employee get?"
});

console.log(result);