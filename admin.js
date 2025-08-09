document.addEventListener('DOMContentLoaded', () => {
    // --- Element Selectors ---
    const addItemForm = document.getElementById('add-item-form');
    const addMachineForm = document.getElementById('add-machine-form');
    const addRecipeForm = document.getElementById('add-recipe-form');

    const addRecipeInputBtn = document.getElementById('add-recipe-input-btn');
    const addRecipeOutputBtn = document.getElementById('add-recipe-output-btn');

    const jsonOutputArea = document.getElementById('json-output-area');
    const copyJsonBtn = document.getElementById('copy-json-btn');

    // --- Event Listeners ---
    if(addItemForm) addItemForm.addEventListener('submit', handleAddItem);
    if(addMachineForm) addMachineForm.addEventListener('submit', handleAddMachine);
    if(addRecipeForm) addRecipeForm.addEventListener('submit', handleAddRecipe);

    if(addRecipeInputBtn) addRecipeInputBtn.addEventListener('click', () => addDynamicInput('recipe-inputs-container', 'input'));
    if(addRecipeOutputBtn) addRecipeOutputBtn.addEventListener('click', () => addDynamicInput('recipe-outputs-container', 'output'));

    if(copyJsonBtn) copyJsonBtn.addEventListener('click', copyJsonToClipboard);

    // --- Form Handlers ---
    async function handleAddItem(event) {
        event.preventDefault();
        const itemId = document.getElementById('item-id').value;
        const itemName = document.getElementById('item-name').value;
        const itemImageInput = document.getElementById('item-image');

        if (!itemId || !itemName) {
            alert('Item ID and Item Name are required.');
            return;
        }

        const itemObject = {
            id: itemId,
            name: itemName,
        };

        if (itemImageInput.files.length > 0) {
            try {
                const imageBase64 = await fileToBase64(itemImageInput.files[0]);
                itemObject.image = imageBase64;
            } catch (error) {
                console.error('Error converting image to Base64:', error);
                alert('Failed to read image file.');
                return;
            }
        }

        displayJson(itemObject);
    }

    function handleAddMachine(event) {
        event.preventDefault();
        const machineId = document.getElementById('machine-id').value;
        const machineName = document.getElementById('machine-name').value;

        if (!machineId || !machineName) {
            alert('Machine ID and Machine Name are required.');
            return;
        }

        const machineObject = {
            id: machineId,
            name: machineName,
        };

        displayJson(machineObject);
    }

    function handleAddRecipe(event) {
        event.preventDefault();

        const recipeObject = {
            id: document.getElementById('recipe-id').value,
            inputs: getDynamicInputs('recipe-inputs-container'),
            outputs: getDynamicInputs('recipe-outputs-container'),
            machineId: document.getElementById('recipe-machine-id').value,
            duration: parseInt(document.getElementById('recipe-duration').value, 10),
            euPerTick: parseInt(document.getElementById('recipe-eut').value, 10),
        };

        if (!recipeObject.id || !recipeObject.machineId || isNaN(recipeObject.duration) || isNaN(recipeObject.euPerTick)) {
            alert('Please fill out all required recipe fields.');
            return;
        }

        if (recipeObject.inputs.length === 0 || recipeObject.outputs.length === 0) {
            alert('A recipe must have at least one input and one output.');
            return;
        }

        displayJson(recipeObject);
    }

    // --- Dynamic Input/Output Logic ---
    function addDynamicInput(containerId, type) {
        const container = document.getElementById(containerId);
        const div = document.createElement('div');
        div.className = 'dynamic-input-row';

        div.innerHTML = `
            <input type="text" placeholder="Item ID" class="${type}-item-id" required>
            <input type="number" placeholder="Quantity" class="${type}-quantity" required min="1" value="1">
            <button type="button" class="remove-btn" style="background-color: #dc3545;">Remove</button>
        `;

        container.appendChild(div);

        div.querySelector('.remove-btn').addEventListener('click', () => {
            div.remove();
        });
    }

    function getDynamicInputs(containerId) {
        const container = document.getElementById(containerId);
        const rows = container.querySelectorAll('.dynamic-input-row');
        const items = [];
        rows.forEach(row => {
            const itemId = row.querySelector('input[type="text"]').value;
            const quantity = parseInt(row.querySelector('input[type="number"]').value, 10);
            if (itemId && quantity) {
                items.push({ itemId, quantity });
            }
        });
        return items;
    }

    // --- Utility Functions ---
    function displayJson(object) {
        jsonOutputArea.textContent = JSON.stringify(object, null, 2);
    }

    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    function copyJsonToClipboard() {
        const jsonText = jsonOutputArea.textContent;
        if (!jsonText || jsonText.trim() === '') {
            alert('Nothing to copy!');
            return;
        }

        navigator.clipboard.writeText(jsonText).then(() => {
            copyJsonBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyJsonBtn.textContent = 'Copy to Clipboard';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy JSON. Please copy it manually.');
        });
    }
});
