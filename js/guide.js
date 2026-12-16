// Study-guide notes, keyed by topic key. They follow the objectives in FBLA's 2026-27 guidelines.
window.GUIDE = {
  stats: `
    <h3>Center and spread</h3>
    <ul>
      <li><b>Mean:</b> the sum divided by the count. Outliers pull it. <b>Median:</b> the middle value when sorted (average the two middle values if the count is even). <b>Mode:</b> the most common value, and the only one that works for unordered categories.</li>
      <li><b>Range:</b> max − min. <b>IQR:</b> Q3 − Q1, the middle 50%, so outliers barely affect it.</li>
      <li>Example: 2, 4, 4, 10 → mean 5, median 4, mode 4, range 8.</li>
      <li><b>Variance:</b> the average squared distance from the mean. <b>Standard deviation:</b> its square root, in the same units as the data.</li>
      <li>Adding a constant to every value moves the mean but not the standard deviation. Multiplying every value changes both.</li>
      <li><b>Covariance:</b> whether two variables move together (any number). <b>Correlation:</b> the same idea scaled to between −1 and 1.</li>
      <li><b>Coefficient of variation:</b> standard deviation ÷ mean. Use it to compare spread across different units.</li>
    </ul>
    <h3>Normal (Gaussian) distribution</h3>
    <ul>
      <li>A symmetric bell curve set by its mean and standard deviation. Mean = median = mode.</li>
      <li><b>68–95–99.7 rule:</b> about 68% of values are within 1 standard deviation, 95% within 2 and 99.7% within 3.</li>
      <li><b>z-score</b> = (value − mean) ÷ standard deviation. A score of 91 with mean 85 and standard deviation 10 has z = 0.6.</li>
      <li><b>Central Limit Theorem:</b> sample means become roughly normal as samples get bigger. <b>Law of large numbers:</b> the sample mean gets closer to the true mean.</li>
    </ul>
    <h3>Probability</h3>
    <ul>
      <li><b>Complement:</b> P(not A) = 1 − P(A). <b>Independent events:</b> P(A and B) = P(A) × P(B).</li>
      <li><b>Expected value:</b> multiply each outcome by its probability and add. Win $10 with chance 0.2, else lose $1: 10(0.2) − 1(0.8) = $1.20.</li>
      <li><b>Bayes’ theorem:</b> P(A|B) = P(B|A) × P(A) ÷ P(B). It turns a prior into a posterior.</li>
      <li><b>Binomial:</b> successes in n tries. <b>Poisson:</b> events in an interval (rate λ). <b>Exponential:</b> waiting time until the next event.</li>
      <li><b>p-value:</b> the chance of data at least this extreme if the null hypothesis is true. Below 0.05 is usually called significant.</li>
      <li><b>Type I error:</b> false alarm. <b>Type II error:</b> missing a real effect.</li>
    </ul>
    <h3>Variables</h3>
    <ul><li><b>Discrete:</b> counted (number of students). <b>Continuous:</b> measured (height, time, temperature).</li></ul>`,
  analysis: `
    <h3>Choose the right chart</h3>
    <div class="table-scroll"><table class="data"><thead><tr><th>You want to show</th><th>Use</th></tr></thead><tbody>
      <tr><td>Change over time</td><td>Line graph</td></tr>
      <tr><td>Comparison of categories</td><td>Bar chart</td></tr>
      <tr><td>Distribution of one numeric variable</td><td>Histogram</td></tr>
      <tr><td>Relationship between two numeric variables</td><td>Scatter plot</td></tr>
      <tr><td>Parts of a whole</td><td>Pie chart</td></tr>
      <tr><td>Quartiles and outliers</td><td>Box plot</td></tr>
      <tr><td>Strength across a grid</td><td>Heatmap</td></tr></tbody></table></div>
    <p>Points more than 1.5 × IQR beyond the quartiles of a box plot are usually marked as outliers.</p>
    <h3>Multivariate data (three or more variables)</h3>
    <ul>
      <li><b>Dependence methods</b> predict one variable from others, such as multiple linear or logistic regression.</li>
      <li><b>Interdependence methods</b> look for structure with no target variable, such as clustering, factor analysis and PCA.</li>
      <li><b>Multiple linear regression</b> predicts a number from several inputs. <b>Logistic regression</b> predicts the probability of a class, between 0 and 1.</li>
      <li>Correlation is not causation.</li>
    </ul>
    <h3>Clean data and data quality</h3>
    <ul>
      <li>“Garbage in, garbage out”: bad data gives bad results, however good the model is.</li>
      <li>Watch for duplicates, missing values, inconsistent formats, outliers and unreliable sources.</li>
      <li>Six common quality dimensions: accuracy, completeness, consistency, timeliness, validity, uniqueness.</li>
      <li><b>Sampling:</b> stratified takes some from every subgroup, cluster takes whole subgroups, and convenience takes whoever is easy to reach (often biased).</li>
    </ul>
    <h3>Algorithms in real life</h3>
    <ul>
      <li><b>Linear regression:</b> house prices. <b>Logistic regression:</b> spam or not spam. <b>Decision trees:</b> loan approval. <b>k-means:</b> customer segments.</li>
    </ul>`,
  tools: `
    <h3>SQL</h3>
    <pre class="code"><code>SELECT city, SUM(sales) AS total
FROM orders
WHERE year = 2026
GROUP BY city
HAVING SUM(sales) &gt; 1000
ORDER BY total DESC;</code></pre>
    <ul>
      <li><b>WHERE</b> filters rows before grouping. <b>HAVING</b> filters groups after.</li>
      <li><b>ORDER BY</b> sorts ascending unless you add DESC.</li>
      <li>Aggregates: COUNT(), SUM(), AVG(), MIN(), MAX().</li>
      <li><b>INNER JOIN:</b> only matching rows. <b>LEFT JOIN:</b> every left row plus matches. <b>FULL OUTER JOIN:</b> every row from both tables.</li>
    </ul>
    <h3>Python libraries</h3>
    <div class="table-scroll"><table class="data"><thead><tr><th>Library</th><th>Used for</th></tr></thead><tbody>
      <tr><td>Pandas</td><td>Tables (DataFrames), cleaning, filtering</td></tr>
      <tr><td>NumPy</td><td>Arrays and fast math</td></tr>
      <tr><td>Matplotlib</td><td>Charts</td></tr>
      <tr><td>Seaborn</td><td>Statistical charts, built on Matplotlib</td></tr>
      <tr><td>Scikit-learn</td><td>Traditional machine learning</td></tr>
      <tr><td>PyTorch, TensorFlow</td><td>Deep learning</td></tr></tbody></table></div>
    <p>Common Pandas cleaning steps: <code>drop_duplicates()</code>, <code>dropna()</code>, <code>fillna()</code>, <code>astype()</code>, <code>merge()</code>, <code>groupby()</code>.</p>
    <h3>R packages</h3>
    <ul>
      <li>R was designed for statistics and visualization.</li>
      <li><b>dplyr</b> manipulates, <b>tidyr</b> reshapes (wide ↔ long), <b>ggplot2</b> plots and <b>readr</b> imports. The <b>tidyverse</b> bundles them.</li>
    </ul>
    <h3>Relational databases</h3>
    <ul>
      <li>Data is stored in tables. A <b>row</b> is a record and a <b>column</b> is a field.</li>
      <li><b>Primary key:</b> uniquely identifies a row. <b>Foreign key:</b> points to a primary key in another table.</li>
      <li><b>Schema:</b> the structure of the database.</li>
    </ul>`,
  basics: `
    <h3>Generative AI</h3>
    <ul>
      <li>Creates new text, images, audio or code by learning patterns (probabilities) from training data. Older analytical AI mostly classifies or predicts.</li>
      <li><b>Good at:</b> drafting, summarizing, translating, brainstorming, prototyping.</li>
      <li><b>Limits:</b> it can be confidently wrong (hallucination), repeat bias and be out of date. A human should review the output.</li>
      <li><b>Uses:</b> healthcare notes, drug research, digital art, software, marketing.</li>
    </ul>
    <h3>AI subfields</h3>
    <ul>
      <li><b>Computer vision:</b> images and video (face recognition). <b>NLP:</b> language (chatbots, translation).</li>
      <li><b>Robotics:</b> AI plus hardware that moves. <b>Human interaction:</b> how a system behaves with people, such as tone and timing.</li>
      <li><b>Narrow AI</b> is built for particular tasks. <b>General AI</b> would match humans across all tasks.</li>
      <li><b>Turing Test:</b> can a machine’s conversation pass as human?</li>
    </ul>
    <h3>Large language models (LLMs)</h3>
    <ul>
      <li>Neural networks trained on huge amounts of text to predict what comes next. Many have billions of <b>parameters</b>.</li>
      <li>They use the <b>transformer</b> design. <b>Self-attention</b> weighs how words relate, which keeps context over long passages.</li>
      <li>A rule-based chatbot follows a script. An LLM generates new wording.</li>
    </ul>`,
  ml: `
    <h3>Types of learning</h3>
    <div class="table-scroll"><table class="data"><thead><tr><th>Type</th><th>Learns from</th><th>Examples</th></tr></thead><tbody>
      <tr><td>Supervised</td><td>Labeled data</td><td>Regression, decision trees, SVM, k-NN</td></tr>
      <tr><td>Unsupervised</td><td>Unlabeled data</td><td>k-means, PCA</td></tr>
      <tr><td>Reinforcement</td><td>Rewards and penalties</td><td>Game agents, robots</td></tr></tbody></table></div>
    <p>Quick choice: predict a number → regression. Predict a category → classification. Find groups with no labels → clustering. Learn by trial and error → reinforcement.</p>
    <h3>Training, validation and test data</h3>
    <ul>
      <li><b>Training</b> fits the model, <b>validation</b> tunes settings (hyperparameters), and <b>test</b> gives the final score.</li>
      <li><b>Data leakage:</b> test information slips into training and makes scores look too good.</li>
      <li><b>k-fold cross-validation:</b> train on k − 1 folds, validate on the one left out, and rotate.</li>
      <li><b>Overfitting:</b> great on training data, poor on new data (high variance). Fix with more data, a simpler model, regularization, dropout or early stopping.</li>
      <li><b>Underfitting:</b> poor on both (high bias). Use a more complex model or better features.</li>
    </ul>
    <h3>How algorithms behave</h3>
    <ul>
      <li><b>Decision tree:</b> splits that reduce impurity (entropy or Gini). Pruning limits overfitting.</li>
      <li><b>Random forest:</b> averages many trees built on random samples. <b>Gradient boosting:</b> builds trees in order, each fixing earlier errors.</li>
      <li><b>k-NN:</b> votes among the nearest points. <b>SVM:</b> the widest margin between classes. <b>Naive Bayes:</b> assumes features are independent given the class.</li>
      <li><b>Lasso (L1)</b> can shrink weights to zero. <b>Ridge (L2)</b> only makes them smaller.</li>
    </ul>
    <h3>Metrics</h3>
    <ul>
      <li><b>Precision</b> = TP ÷ (TP + FP): when it says yes, how often is it right? <b>Recall</b> = TP ÷ (TP + FN): how many real cases did it find?</li>
      <li><b>F1</b> = 2 × precision × recall ÷ (precision + recall). Prefer recall when misses are dangerous, such as disease screening.</li>
      <li><b>AUC</b> of 1.0 is perfect and 0.5 is random guessing. <b>MSE</b> is for regression and punishes big errors.</li>
    </ul>
    <h3>Deep learning</h3>
    <ul>
      <li>Neural networks with many layers. Each neuron computes a weighted sum plus a bias, then applies an activation function.</li>
      <li><b>Gradient descent</b> steps toward lower loss, and the <b>learning rate</b> sets the step size. <b>Backpropagation</b> sends errors backward using the chain rule.</li>
      <li><b>Sigmoid</b> outputs 0 to 1. It can cause <b>vanishing gradients</b>, where early layers stop learning.</li>
      <li><b>CNN:</b> images. <b>RNN:</b> sequences. <b>Transformer:</b> modern language models. <b>Autoencoder:</b> compress, then rebuild.</li>
      <li><b>Transfer learning:</b> reuse a pre-trained model on a new task.</li>
    </ul>`,
  reason: `
    <h3>Logic</h3>
    <ul>
      <li><b>Propositional logic:</b> whole statements that are true or false. <b>Predicate (first-order) logic</b> adds objects, properties, relations and quantifiers.</li>
      <li><b>∀</b> means “for all”. <b>∃</b> means “there exists”.</li>
      <li>∀x (Student(x) ∧ Studies(x) → Passes(x)): every student who studies passes.</li>
      <li>∃x (Dog(x) ∧ Barks(x)): at least one dog barks.</li>
      <li><b>Modus ponens:</b> P is true and P → Q, so Q is true.</li>
      <li><b>Sound:</b> never proves something that doesn’t follow. <b>Complete:</b> can prove everything that does.</li>
      <li><b>Unification</b> matches variables. <b>Skolemization</b> removes ∃. <b>Resolution</b> combines clauses with opposite parts. <b>Horn clauses</b> (at most one positive literal) power Prolog.</li>
    </ul>
    <h3>Kinds of reasoning</h3>
    <ul>
      <li><b>Deductive:</b> general rule → specific case. <b>Inductive:</b> specific cases → general rule. <b>Abductive:</b> evidence → most likely cause.</li>
      <li><b>Forward chaining:</b> start from facts. <b>Backward chaining:</b> start from the goal.</li>
      <li><b>Logic-based</b> systems say true or false. <b>Probability-based</b> systems give degrees of belief, so they handle uncertainty. <b>Fuzzy logic</b> allows partial truth, such as “somewhat warm”.</li>
    </ul>
    <h3>Bayesian networks</h3>
    <ul>
      <li>A <b>directed acyclic graph (DAG)</b>. <b>Nodes</b> are variables, <b>edges</b> show direct influence, and there are no cycles.</li>
      <li>Each node has a <b>conditional probability table</b> based on its parents.</li>
      <li>Two children whose only link is a shared parent become independent once the parent is known.</li>
      <li>Large networks often use sampling such as <b>MCMC</b>, because exact answers take too long.</li>
      <li><b>Markov property:</b> the next state depends only on the current one. In a <b>hidden Markov model</b>, the Viterbi algorithm finds the most likely hidden states.</li>
    </ul>
    <h3>Representing knowledge</h3>
    <ul>
      <li><b>Semantic network:</b> concepts linked by “is a” and “has a”. <b>Knowledge graph:</b> subject–predicate–object triples. <b>Ontology:</b> a formal description of a field’s concepts. <b>Frame:</b> slots with values.</li>
      <li><b>Expert system</b> = knowledge base + inference engine.</li>
    </ul>`,
  ethics: `
    <h3>Dilemmas</h3>
    <ul>
      <li><b>Self-driving cars:</b> how to weigh harm to passengers and pedestrians, and who is responsible.</li>
      <li><b>Generative AI:</b> deepfakes, copyright, academic honesty. <b>Surveillance:</b> tracking people without consent.</li>
    </ul>
    <h3>Bias</h3>
    <ul>
      <li>AI inherits bias from its data. A hiring tool trained on past hires can repeat past discrimination.</li>
      <li>If a group is underrepresented in the training data, accuracy often drops for that group.</li>
      <li>Ways to reduce it: diverse data, regular bias audits, human oversight.</li>
    </ul>
    <h3>Security and privacy with LLMs</h3>
    <ul>
      <li>Don’t paste confidential, medical or customer data into a public AI tool.</li>
      <li><b>Data leakage:</b> private training data shows up in output. <b>Prompt injection:</b> input that tricks the model into ignoring its instructions.</li>
      <li><b>GDPR:</b> the EU’s data protection law.</li>
    </ul>
    <h3>Credibility</h3>
    <ul><li><b>Hallucination:</b> output that sounds right but is made up, such as fake quotes or sources. LLMs produce likely text, not verified facts, so check important claims.</li></ul>
    <h3>Key principles</h3>
    <ul>
      <li><b>Transparency:</b> open about how the system and its data are used. <b>Explainability:</b> people can understand why it gave an output. <b>Accountability:</b> someone is responsible. <b>Human-in-the-loop:</b> people review results.</li>
    </ul>`,
  literacy: `
    <h3>What data science is</h3>
    <ul>
      <li>It combines statistics, programming and subject knowledge to get insights from data.</li>
      <li><b>Business intelligence</b> mostly reports what happened. <b>Data science</b> also predicts what may happen.</li>
    </ul>
    <h3>The data science process</h3>
    <p>Define the problem → collect data → clean and wrangle → explore (EDA) → model → evaluate → communicate or deploy.</p>
    <h3>Types of data</h3>
    <ul>
      <li><b>Structured:</b> rows and columns (SQL tables, spreadsheets). <b>Unstructured:</b> no fixed format (emails, audio, images, video).</li>
      <li><b>Numeric:</b> discrete (counts) or continuous (measurements). <b>Categorical:</b> nominal (no order, like blood type) or ordinal (ordered, like Poor to Excellent).</li>
      <li>Trap: zip codes and ID numbers look numeric but are <b>categorical</b>. Averaging them means nothing.</li>
      <li><b>Primary data:</b> you collect it (survey, your sensors). <b>Secondary data:</b> someone else did (census).</li>
      <li><b>Metadata:</b> data about data.</li>
    </ul>
    <h3>Wrangling and transformation</h3>
    <ul>
      <li><b>Imputation:</b> fill in missing values. <b>Deduplication:</b> remove repeats. <b>Encoding:</b> turn categories into numbers. <b>Scaling:</b> put features on a similar range. <b>ETL:</b> extract, transform, load.</li>
    </ul>
    <h3>Binary, decimal and hexadecimal</h3>
    <ul>
      <li><b>Binary places:</b> 128, 64, 32, 16, 8, 4, 2, 1. Add the places that have a 1: 1101 = 8 + 4 + 1 = 13.</li>
      <li><b>Hex digits:</b> A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.</li>
      <li><b>Hex → decimal:</b> first digit × 16 + second digit. 2A = 2 × 16 + 10 = 42.</li>
      <li><b>Decimal → hex:</b> divide by 16. 45 ÷ 16 = 2 remainder 13, so 2D.</li>
      <li><b>Binary ↔ hex:</b> every 4 bits is one hex digit. 1101 0110 = D6.</li>
      <li>Worth memorizing: FF = 255, and 10000000 in binary = 128.</li>
    </ul>`,
};
