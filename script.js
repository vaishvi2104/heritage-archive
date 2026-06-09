// STEP 2 TO CONNECT DATABASE: Grab API Keys from your Supabase Dashboard
// Go to Supabase > Settings (Gear Icon) > API to find these keys.
const SUPABASE_URL = "https://xmzkpyeexelhjbizxfu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtemtweWVleGVsaGpiaWZ6eGZ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5ODE1ODgsImV4cCI6MjA5NjU1NzU4OH0.qbqIpp_y7GrfibMalUTsPbwETrSPx3lODM80680MVdo";
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const remediesGrid = document.querySelector('.remedies-grid');
const searchInput = document.getElementById('searchInput');
const categoryChips = document.querySelectorAll('.cat-chip');
const remedyForm = document.getElementById('remedyForm');
let currentCategory = "All Remedies";

// Function to fetch data from the cloud table
async function fetchRemedies() {
    const text = searchInput.value.toLowerCase();

    // Start a cloud query search targeting the 'remedies' table
    let query = _supabase.from('remedies').select('*').order('created_at', { ascending: false });

    // Filter by category chip selection
    if (currentCategory !== "All Remedies") {
        query = query.eq('category', currentCategory);
    }
    
    // Filter by typing in the search bar
    if (text) {
        query = query.or(`title.ilike.%${text}%,description.ilike.%${text}%,ingredients.ilike.%${text}%`);
    }

    const { data, error } = await query;

    if (error) {
        console.error("Error drawing records from cloud table:", error);
        return;
    }

    renderToUI(data);
}

// Function to render downloaded list arrays into cards on screen
function renderToUI(list) {
    remediesGrid.innerHTML = "";
    if(!list || list.length === 0) {
        remediesGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #888; padding: 40px 0;">No matching entries found in the database. Add your own below!</p>`;
        return;
    }
    
    list.forEach(item => {
        let tagClass = "cold";
        if(item.category.includes("Baby")) tagClass = "baby";
        if(item.category.includes("Digestion")) tagClass = "digestion";
        if(item.category.includes("Skin")) tagClass = "skin";

        const card = document.createElement('div');
        card.className = 'remedy-card';
        card.innerHTML = `
            <span class="tag ${tagClass}">${item.category}</span>
            <h3>${item.title}</h3>
            <div class="ingredients"><strong>Ingredients:</strong> ${item.ingredients}</div>
            <p class="description">${item.description}</p>
        `;
        remediesGrid.appendChild(card);
    });
}

// Listeners for searching and tracking filter click events
searchInput.addEventListener('input', fetchRemedies);

categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
        document.querySelector('.cat-chip.active').classList.remove('active');
        chip.classList.add('active');
        currentCategory = chip.innerText;
        fetchRemedies();
    });
});

// Event handling to upload form entries straight to the cloud database rows
remedyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('remedyTitle').value;
    const category = document.getElementById('remedyCategory').value;
    const ingredients = document.getElementById('remedyIngredients').value;
    const description = document.getElementById('remedyDesc').value;

    // Send data to Supabase
    const { error } = await _supabase.from('remedies').insert([{ title, category, ingredients, description }]);

    if (error) {
        alert("Upload error: " + error.message);
    } else {
        remedyForm.reset();
        alert("Success! This traditional wisdom has been permanently saved to the global cloud server database.");
        fetchRemedies(); // Refresh the list automatically
        document.getElementById('archive').scrollIntoView({ behavior: 'smooth' });
    }
});

// Run initial execution query on boot startup load
fetchRemedies();
