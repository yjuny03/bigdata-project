const summaryDescriptions = {
  total_clean_data: "중복 제거 후 최종 분석에 사용한 전체 데이터 수",
  phishing_count: "최종 분석 데이터 중 피싱 URL 개수",
  legitimate_count: "최종 분석 데이터 중 정상 URL 개수",

  phishing_avg_url_length: "피싱 URL의 평균 URL 길이",
  legitimate_avg_url_length: "정상 URL의 평균 URL 길이",

  phishing_avg_digits: "피싱 URL에 포함된 평균 숫자 개수",
  legitimate_avg_digits: "정상 URL에 포함된 평균 숫자 개수",

  phishing_avg_special_chars: "피싱 URL에 포함된 평균 특수문자 개수",
  legitimate_avg_special_chars: "정상 URL에 포함된 평균 특수문자 개수",

  q3_long_url_finding: "Q3 기준 long_url 그룹에서 피싱 URL이 더 많이 나타났다는 결과",
  q3_many_digits_finding: "Q3 기준 many_digits 그룹에서 피싱 URL이 더 많이 나타났다는 결과",
  q3_many_special_chars_finding: "Q3 기준 many_special_chars 그룹에서 피싱 URL이 더 많이 나타났다는 결과",

  cluster2_phishing_count: "K-means 군집분석에서 별도 군집으로 분리된 피싱 URL 개수",

  logistic_regression_accuracy: "로지스틱 회귀 모델의 테스트 데이터 기준 정확도",

  main_finding_1: "평균 비교 결과 피싱 URL이 정상 URL보다 더 길고 숫자·특수문자가 많았다는 핵심 결과",
  main_finding_2: "K-means가 구조적으로 복잡한 일부 피싱 URL을 별도 군집으로 분리했다는 핵심 결과",
  main_finding_3: "로지스틱 회귀가 피싱 URL과 정상 URL을 높은 정확도로 분류했다는 핵심 결과"
};

function formatValue(value) {
  if (value === null || value === undefined) {
    return "-";
  }

  if (typeof value === "number") {
    if (Number.isInteger(value)) {
      return value.toLocaleString();
    }
    return value.toFixed(4);
  }

  return String(value);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatCellValue(column, value) {
  const text = formatValue(value);

  if (column.toLowerCase() === "url" && text.length > 45) {
    return `<span class="url-short" title="${escapeHtml(text)}">${escapeHtml(text.slice(0, 45))}...</span>`;
  }

  return escapeHtml(text);
}

function renderTable(tableId, data) {
  const table = document.getElementById(tableId);

  if (!table) return;

  if (!data || data.length === 0) {
    table.innerHTML = "<tr><td>데이터가 없습니다.</td></tr>";
    return;
  }

  const columns = Object.keys(data[0]);

  let html = "<thead><tr>";
  columns.forEach((column) => {
    html += `<th>${escapeHtml(column)}</th>`;
  });
  html += "</tr></thead>";

  html += "<tbody>";
  data.forEach((row) => {
    html += "<tr>";
    columns.forEach((column) => {
      const cellClass = column.toLowerCase() === "url" ? "url-cell" : "";
      html += `<td class="${cellClass}">${formatCellValue(column, row[column])}</td>`;
    });
    html += "</tr>";
  });
  html += "</tbody>";

  table.innerHTML = html;
}

function renderSummaryTable(tableId, data) {
  const table = document.getElementById(tableId);

  if (!table) return;

  if (!data || data.length === 0) {
    table.innerHTML = "<tr><td>데이터가 없습니다.</td></tr>";
    return;
  }

  let html = `
    <thead>
      <tr>
        <th>항목</th>
        <th>설명</th>
        <th>값</th>
      </tr>
    </thead>
    <tbody>
  `;

  data.forEach((row) => {
    const item = row.item;
    const value = row.value;
    const description = summaryDescriptions[item] || "분석 결과 요약 항목";

    html += `
      <tr>
        <td><b>${escapeHtml(item)}</b></td>
        <td>${escapeHtml(description)}</td>
        <td>${formatCellValue("value", value)}</td>
      </tr>
    `;
  });

  html += "</tbody>";

  table.innerHTML = html;
}

function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.target;

      buttons.forEach((btn) => btn.classList.remove("active"));
      panels.forEach((panel) => panel.classList.remove("active"));

      button.classList.add("active");

      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add("active");
      }
    });
  });
}

fetch("./data/phishing_dashboard_data.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("JSON 파일을 불러오지 못했습니다.");
    }
    return response.json();
  })
  .then((data) => {
    renderSummaryTable("summaryTable", data.final_summary);
    renderTable("q3Table", data.q3_values);
    renderTable("cleanViewTable", data.clean_view_sample);
    renderTable("featuresViewTable", data.features_view_sample);
    renderTable("modelTable", data.model_result);
    renderTable("confusionTable", data.confusion_matrix);
    renderTable("clusterTable", data.cluster_summary);
    renderTable("rulesTable", data.rules_result);
    renderTable("wordTable", data.word_result);
  })
  .catch((error) => {
    console.error(error);

    const content = document.querySelector(".content");
    content.innerHTML = `
      <article class="tab-panel active">
        <h2>데이터 로딩 실패</h2>
        <p class="section-desc">
          data/phishing_dashboard_data.json 파일 경로를 확인하세요.
        </p>
      </article>
    `;
  });

initTabs();
