const resumeFile = document.getElementById("resumeFile");
const uploadBox = document.getElementById("uploadBox");
const selectedFile = document.getElementById("selectedFile");

const targetRole = document.getElementById("targetRole");
const jobDescription = document.getElementById("jobDescription");

const analyzeButton =
  document.getElementById("analyzeButton");

const formMessage =
  document.getElementById("formMessage");

const resultsSection =
  document.getElementById("resultsSection");

const matchScore =
  document.querySelector(".match-score");

const strongMatchesList =
  document.querySelector(
    ".result-card:nth-of-type(1) ul"
  );

const skillGapsList =
  document.querySelector(
    ".result-card:nth-of-type(2) ul"
  );

const recommendationsList =
  document.querySelector(
    ".result-card:nth-of-type(3) ul"
  );


/* =========================
   DISPLAY LOGGED-IN USER
========================= */

const userEmailElement =
  document.getElementById("userEmail");

const loggedInEmail =
  localStorage.getItem(
    "resumeai_user_email"
  );

const isPaid =
  localStorage.getItem(
    "resumeai_is_paid"
  ) === "true";

if (userEmailElement && loggedInEmail) {
  userEmailElement.textContent =
    loggedInEmail;
}


/* =========================
   PAID ACCOUNT STATUS
========================= */

const upgradeButton =
  document.getElementById("upgradeButton");

if (upgradeButton && isPaid) {
  upgradeButton.textContent =
    "Pro Active";

  upgradeButton.disabled = true;

  upgradeButton.title =
    "Your Pro access is active";
}


/* =========================
   PDF FILE SELECTION
========================= */

resumeFile?.addEventListener(
  "change",
  () => {

    const file =
      resumeFile.files[0];

    if (!file) {
      selectedFile.textContent = "";
      return;
    }

    if (
      file.type !==
      "application/pdf"
    ) {

      selectedFile.textContent = "";

      formMessage.textContent =
        "Please upload a PDF file.";

      resumeFile.value = "";

      return;
    }

    selectedFile.textContent =
      file.name;

    formMessage.textContent = "";
  }
);


/* =========================
   DRAG AND DROP
========================= */

uploadBox?.addEventListener(
  "dragover",
  (event) => {

    event.preventDefault();

    uploadBox.classList.add(
      "dragover"
    );

  }
);


uploadBox?.addEventListener(
  "dragleave",
  () => {

    uploadBox.classList.remove(
      "dragover"
    );

  }
);


uploadBox?.addEventListener(
  "drop",
  (event) => {

    event.preventDefault();

    uploadBox.classList.remove(
      "dragover"
    );

    const file =
      event.dataTransfer.files[0];

    if (!file) {
      return;
    }

    if (
      file.type !==
      "application/pdf"
    ) {

      formMessage.textContent =
        "Please upload a PDF file.";

      return;
    }

    const dataTransfer =
      new DataTransfer();

    dataTransfer.items.add(file);

    resumeFile.files =
      dataTransfer.files;

    selectedFile.textContent =
      file.name;

    formMessage.textContent = "";
  }
);


/* =========================
   EXTRACT TEXT FROM PDF
========================= */

async function extractPdfText(file) {

  if (!window.pdfjsLib) {

    throw new Error(
      "PDF reader is not loaded. Please refresh the page and try again."
    );

  }

  const arrayBuffer =
    await file.arrayBuffer();

  const loadingTask =
    window.pdfjsLib.getDocument({
      data: arrayBuffer
    });

  const pdf =
    await loadingTask.promise;

  let text = "";

  for (
    let pageNumber = 1;
    pageNumber <= pdf.numPages;
    pageNumber++
  ) {

    const page =
      await pdf.getPage(
        pageNumber
      );

    const content =
      await page.getTextContent();

    const pageText =
      content.items
        .map(
          (item) => item.str
        )
        .join(" ");

    text +=
      pageText + "\n";
  }

  return text.trim();
}


/* =========================
   RENDER RESULT LISTS
========================= */

function renderList(
  element,
  items
) {

  if (!element) {
    return;
  }

  element.innerHTML = "";

  if (
    !Array.isArray(items) ||
    items.length === 0
  ) {

    const li =
      document.createElement("li");

    li.textContent =
      "No items found.";

    element.appendChild(li);

    return;
  }

  items.forEach(
    (item) => {

      const li =
        document.createElement("li");

      li.textContent =
        item;

      element.appendChild(li);

    }
  );
}


/* =========================
   ANALYZE RESUME
========================= */

analyzeButton?.addEventListener(
  "click",
  async () => {

    const file =
      resumeFile?.files[0];

    const role =
      targetRole?.value.trim();

    const description =
      jobDescription?.value.trim();

    formMessage.textContent = "";


    /* Validate resume */

    if (!file) {

      formMessage.textContent =
        "Please upload your resume.";

      return;
    }


    /* Validate role */

    if (!role) {

      formMessage.textContent =
        "Please enter your target role.";

      targetRole.focus();

      return;
    }


    /* Validate job description */

    if (!description) {

      formMessage.textContent =
        "Please paste the job description.";

      jobDescription.focus();

      return;
    }


    /* Disable button */

    analyzeButton.disabled = true;

    const buttonSpan =
      analyzeButton.querySelector(
        "span"
      );

    if (buttonSpan) {

      buttonSpan.textContent =
        "…";

    }

    formMessage.textContent =
      "Reading your resume...";


    try {

      /* =========================
         READ PDF
      ========================== */

      const resumeText =
        await extractPdfText(
          file
        );

      if (!resumeText) {

        throw new Error(
          "Could not extract text from this PDF. Please use a text-based PDF."
        );

      }


      /* =========================
         SEND TO AI
      ========================== */

      formMessage.textContent =
        "Analyzing your resume with AI...";

      const response =
        await fetch(
          "/api/analyze",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              targetRole: role,
              jobDescription:
                description,
              resumeText:
                resumeText
            })
          }
        );


      /* =========================
         READ SERVER RESPONSE
      ========================== */

      const data =
        await response.json();

      if (!response.ok) {

        throw new Error(
          data.error ||
          "Analysis failed."
        );

      }


      /* =========================
         GET AI RESULTS
      ========================== */

      const analysis =
        data.analysis;

      if (!analysis) {

        throw new Error(
          "The AI did not return an analysis."
        );

      }


      /* =========================
         MATCH SCORE
      ========================== */

      if (matchScore) {

        matchScore.textContent =
          `${analysis.matchScore}%`;

      }


      /* =========================
         STRONG MATCHES
      ========================== */

      renderList(
        strongMatchesList,
        analysis.strongMatches
      );


      /* =========================
         SKILL GAPS
      ========================== */

      renderList(
        skillGapsList,
        analysis.skillGaps
      );


      /* =========================
         RECOMMENDATIONS
      ========================== */

      renderList(
        recommendationsList,
        analysis.recommendations
      );


      /* =========================
         SHOW RESULTS
      ========================== */

      formMessage.textContent =
        "Your resume analysis is ready.";

      resultsSection.classList.add(
        "visible"
      );


      /* Scroll to results */

      window.scrollTo({
        top:
          resultsSection.offsetTop -
          80,
        behavior: "smooth"
      });


      console.log(
        "ResumeAI analysis:",
        analysis
      );


    } catch (error) {

      console.error(
        "Resume analysis error:",
        error
      );

      formMessage.textContent =
        error.message ||
        "Unable to analyze your resume.";

    } finally {

      analyzeButton.disabled = false;

      if (buttonSpan) {

        buttonSpan.textContent =
          "→";

      }

    }

  }
);


/* =========================
   LOGOUT
========================= */

const logoutButton =
  document.getElementById(
    "logoutButton"
  );

logoutButton?.addEventListener(
  "click",
  () => {

    localStorage.removeItem(
      "resumeai_user_email"
    );

    localStorage.removeItem(
      "resumeai_is_paid"
    );

    window.location.href =
      "/";

  }
);


/* =========================
   STRIPE UPGRADE
========================= */

upgradeButton?.addEventListener(
  "click",
  async () => {

    if (isPaid) {
      return;
    }

    const email =
      localStorage.getItem(
        "resumeai_user_email"
      );

    if (!email) {

      alert(
        "Please log in first."
      );

      return;
    }

    upgradeButton.disabled = true;

    upgradeButton.textContent =
      "Loading...";


    try {

      const response =
        await fetch(
          "/api/create-checkout-session",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              email: email
            })
          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.error ||
          "Unable to start checkout."
        );

      }


      window.location.href =
        data.url;


    } catch (error) {

      console.error(
        "Stripe checkout error:",
        error
      );

      alert(
        error.message ||
        "Unable to start checkout."
      );

      upgradeButton.disabled =
        false;

      upgradeButton.textContent =
        "Upgrade to Pro";

    }

  }
);