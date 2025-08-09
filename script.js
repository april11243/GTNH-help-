document.addEventListener('DOMContentLoaded', () => {
    let data = null;

    // Fetch data from data.json
    async function loadData() {
        try {
            const response = await fetch('data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            data = await response.json();
            populateItemList(data.items);
        } catch (error) {
            console.error("Could not load data:", error);
            const itemList = document.getElementById('item-list');
            itemList.innerHTML = '<p>Error loading data. Please check the console for details.</p>';
        }
    }

    // Populate the item list
    function populateItemList(items) {
        const itemList = document.getElementById('item-list');
        itemList.innerHTML = ''; // Clear existing items
        items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('item');
            itemElement.textContent = item.name;
            itemElement.dataset.itemId = item.id;
            itemElement.addEventListener('click', () => showRecipeDetails(item.id));
            itemList.appendChild(itemElement);
        });
    }

    // Show recipe details for a selected item
    function showRecipeDetails(itemId) {
        const recipeDetails = document.getElementById('recipe-details');
        const recipes = data.recipes.filter(recipe =>
            recipe.outputs.some(output => output.itemId === itemId)
        );

        if (recipes.length === 0) {
            recipeDetails.innerHTML = '<h3>No recipes found for this item.</h3>';
            return;
        }

        let html = `<h2>Recipes for ${getItemName(itemId)}</h2>`;
        recipes.forEach(recipe => {
            html += '<div class="recipe">';
            html += '<h3>Recipe</h3>';
            html += `<p><strong>Machine:</strong> ${getMachineName(recipe.machineId)}</p>`;
            html += `<p><strong>Duration:</strong> ${recipe.duration} ticks</p>`;
            html += `<p><strong>Energy:</strong> ${recipe.euPerTick} EU/t</p>`;

            html += '<h4>Inputs:</h4><ul>';
            recipe.inputs.forEach(input => {
                html += `<li>${input.quantity} x ${getItemName(input.itemId)}</li>`;
            });
            html += '</ul>';

            html += '<h4>Outputs:</h4><ul>';
            recipe.outputs.forEach(output => {
                html += `<li>${output.quantity} x ${getItemName(output.itemId)}</li>`;
            });
            html += '</ul>';

            html += '</div>';
        });
        recipeDetails.innerHTML = html;
    }

    // Helper functions to get names from IDs
    function getItemName(itemId) {
        const item = data.items.find(i => i.id === itemId);
        return item ? item.name : 'Unknown Item';
    }

    function getMachineName(machineId) {
        const machine = data.machines.find(m => m.id === machineId);
        return machine ? machine.name : 'Unknown Machine';
    }

    // Search functionality
    const searchBar = document.getElementById('search-bar');
    searchBar.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredItems = data.items.filter(item =>
            item.name.toLowerCase().includes(searchTerm)
        );
        populateItemList(filteredItems);
    });

    // Initial load
    loadData();
});
