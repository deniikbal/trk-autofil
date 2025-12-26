// Listen for messages from popup
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    if (request.action === 'fillFormAtasan') {
        // Handle Edit Atasan form
        fillFormAtasan(request.data).then(result => {
            sendResponse({ success: result });
        });
        return true;
    } else if (request.action === 'fillFormJabatan') {
        // Handle Edit Jabatan form
        const result = fillFormJabatan(request.data);
        sendResponse({ success: result });
        return true;
    }
});

// Function to fill EDIT ATASAN form (NIP, Jabatan, Unit Kerja) - Multiple sections
async function fillFormAtasan(data) {
    console.log('[Auto Fill - Atasan] Starting auto-fill for multiple sections...');
    console.log('[Auto Fill - Atasan] Data:', data);

    // STEP 1: Find all fieldsets and fill NIP fields with appropriate data
    const allFieldsets = document.querySelectorAll('fieldset');
    const fieldsetsProcessed = [];

    for (let fieldset of allFieldsets) {
        const legend = fieldset.querySelector('legend');
        const sectionName = legend ? legend.textContent.trim() : 'Unknown Section';

        // Determine which NIP to use based on section name
        let nipValue, jabatanValue, unitKerjaValue;
        let isPenilai = sectionName.toLowerCase().includes('penilai');

        if (isPenilai) {
            nipValue = data.nipPenilai;
            jabatanValue = data.jabatanPenilai;
            unitKerjaValue = data.unitKerjaPenilai;
            console.log(`[Auto Fill - Atasan] Section "${sectionName}" → Using Atasan Penilai data`);
        } else {
            nipValue = data.nip;
            jabatanValue = data.jabatan;
            unitKerjaValue = data.unitKerja;
            console.log(`[Auto Fill - Atasan] Section "${sectionName}" → Using Atasan Form data`);
        }

        // Find NIP field in this fieldset
        const nipField = findFieldInContainerByPlaceholder(fieldset, 'Masukkan NIP Atasan');
        if (nipField && nipValue) {
            fillAndHighlight(nipField, nipValue);
            fieldsetsProcessed.push({
                fieldset,
                sectionName,
                isPenilai,
                jabatanValue,
                unitKerjaValue
            });
            console.log(`[Auto Fill - Atasan] ✓ NIP filled in "${sectionName}"`);
        }
    }

    if (fieldsetsProcessed.length === 0) {
        console.log('[Auto Fill - Atasan] ✗ No NIP fields found');
        return false;
    }

    console.log(`[Auto Fill - Atasan] Waiting 3 seconds for AJAX lookup...`);
    await sleep(3000);
    console.log(`[Auto Fill - Atasan] Proceeding to fill Jabatan and Unit Kerja...`);

    // STEP 2: Process each fieldset with appropriate data
    let totalFieldsFilled = fieldsetsProcessed.length;

    for (let { fieldset, sectionName, isPenilai, jabatanValue, unitKerjaValue } of fieldsetsProcessed) {
        console.log(`[Auto Fill - Atasan] Processing section: "${sectionName}"`);

        // Find Jabatan field in this specific fieldset
        let jabatanField = findFieldInContainer(fieldset, [
            'Jabatan Atasan Form target',
            'Jabatan Atasan Form Realisasi',
            'Jabatan Atasan'
        ]);

        if (jabatanField && jabatanValue && fillAndHighlight(jabatanField, jabatanValue)) {
            console.log(`[Auto Fill - Atasan] ✓ Jabatan filled in "${sectionName}"`);
            totalFieldsFilled++;
        }

        // Find Unit Kerja field in this specific fieldset
        let unitKerjaField = findFieldInContainer(fieldset, [
            'Unit Kerja Form target',
            'Unit Kerja Form Realisasi',
            'Unit Kerja'
        ]);

        if (unitKerjaField && unitKerjaValue && fillAndHighlight(unitKerjaField, unitKerjaValue)) {
            console.log(`[Auto Fill - Atasan] ✓ Unit Kerja filled in "${sectionName}"`);
            totalFieldsFilled++;
        }
    }

    console.log(`[Auto Fill - Atasan] Filled ${totalFieldsFilled} fields total across all sections`);
    return totalFieldsFilled > 0;
}

// Function to fill EDIT JABATAN form (Unit Kerja only) - Single field in modal
function fillFormJabatan(data) {
    console.log('[Auto Fill - Jabatan] Starting auto-fill for Unit Kerja...');
    console.log('[Auto Fill - Jabatan] Data:', data);

    // Find the visible modal dialog
    let modalContainer = null;
    const modals = document.querySelectorAll('.modal-dialog, .modal.show, .modal.in, [role="dialog"]');

    console.log(`[Auto Fill - Jabatan] Found ${modals.length} potential modal(s)`);

    for (let modal of modals) {
        // Check if modal is visible
        const computedStyle = window.getComputedStyle(modal);
        if (computedStyle.display !== 'none' && computedStyle.visibility !== 'hidden') {
            // Check modal title
            const modalTitle = modal.querySelector('.modal-title, h4.modal-title');
            const titleText = modalTitle ? modalTitle.textContent.trim() : 'NO TITLE';

            console.log(`[Auto Fill - Jabatan] Checking modal with title: "${titleText}"`);

            if (titleText.toLowerCase().includes('edit jabatan') || titleText.toLowerCase().includes('jabatan')) {
                modalContainer = modal;
                console.log('[Auto Fill - Jabatan] ✓ Found "Edit Jabatan" modal by title');
                break;
            } else if (modals.length === 1) {
                // If only one modal, use it
                modalContainer = modal;
                console.log('[Auto Fill - Jabatan] ✓ Using only visible modal');
                break;
            }
        }
    }

    if (!modalContainer) {
        // Fallback: find modal by checking parent visibility
        const allModals = document.querySelectorAll('.modal');
        for (let modal of allModals) {
            const parent = modal.parentElement || modal;
            const style = window.getComputedStyle(parent);
            if (style.display !== 'none') {
                modalContainer = modal;
                console.log('[Auto Fill - Jabatan] ✓ Found modal (fallback)');
                break;
            }
        }
    }

    if (!modalContainer) {
        console.log('[Auto Fill - Jabatan] ✗ Modal tidak ditemukan atau belum terbuka');
        console.log('[Auto Fill - Jabatan] → Buka modal "Edit Jabatan" DULU, lalu coba lagi.');
        return false;
    }

    let unitKerjaField = null;

    // Strategy 1: Find by exact label match "Unit Kerja" in modal
    const allFormGroups = modalContainer.querySelectorAll('.form-group');
    console.log(`[Auto Fill - Jabatan] Found ${allFormGroups.length} form-group(s) in modal`);

    for (let formGroup of allFormGroups) {
        const labels = formGroup.querySelectorAll('label');
        console.log(`[Auto Fill - Jabatan] Form-group has ${labels.length} label(s)`);

        for (let label of labels) {
            const labelText = label.textContent.trim();
            console.log(`[Auto Fill - Jabatan] Checking label: "${labelText}"`);

            // Exact match for "Unit Kerja" (not Jabatan)
            if (labelText === 'Unit Kerja') {
                // Find input in THIS specific form-group
                const input = formGroup.querySelector('input:not([type="hidden"]), select, textarea');
                if (input) {
                    unitKerjaField = input;
                    console.log('[Auto Fill - Jabatan] ✓ Found Unit Kerja field by exact label match');
                    break;
                }
            }
        }
        if (unitKerjaField) break;
    }

    // Strategy 2: Search within modal for label containing "Unit Kerja" (fallback)
    if (!unitKerjaField) {
        console.log('[Auto Fill - Jabatan] Trying fallback: searching in modal by label');
        const labels = modalContainer.querySelectorAll('label');
        console.log(`[Auto Fill - Jabatan] Total labels found in modal: ${labels.length}`);

        // Debug: show all labels
        if (labels.length > 0) {
            console.log('[Auto Fill - Jabatan] All labels in modal:');
            labels.forEach((label, index) => {
                console.log(`  ${index + 1}. "${label.textContent.trim()}"`);
            });
        }

        for (let label of labels) {
            const labelText = label.textContent.trim();
            if (labelText.toLowerCase().includes('unit kerja')) {
                console.log(`[Auto Fill - Jabatan] Found matching label: "${labelText}"`);

                // Try finding input in parent or sibling structure  
                let parent = label.parentElement;
                while (parent && parent !== modalContainer) {
                    const input = parent.querySelector('input:not([type="hidden"]), select, textarea');
                    if (input) {
                        unitKerjaField = input;
                        console.log('[Auto Fill - Jabatan] ✓ Found Unit Kerja field (in parent)');
                        break;
                    }
                    parent = parent.parentElement;
                }

                if (unitKerjaField) break;
            }
        }
    }

    // Use simplified fill for Edit Jabatan to avoid Vue errors
    if (unitKerjaField && fillAndHighlightSimple(unitKerjaField, data.unitKerja)) {
        console.log('[Auto Fill - Jabatan] ✓ Unit Kerja filled successfully');
        return true;
    } else {
        console.log('[Auto Fill - Jabatan] ✗ Unit Kerja field not found in modal');
        console.log('[Auto Fill - Jabatan] Tip: Pastikan modal Edit Jabatan sudah terbuka penuh');
        return false;
    }
}

// Simplified fill for editing existing form values (minimal event triggering)
function fillAndHighlightSimple(field, value) {
    if (!field) return false;

    console.log(`[Auto Fill] Filling field (simple mode) with value: "${value}"`);

    // Just set the value directly
    field.value = value;

    // Trigger only essential events
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));

    console.log('[Auto Fill] Simple fill completed');

    // Add highlight effect
    const originalBorder = field.style.border;
    const originalBackground = field.style.background;

    field.style.border = '2px solid #38ef7d';
    field.style.background = '#d4edda';
    field.style.transition = 'all 0.3s ease';

    setTimeout(() => {
        field.style.border = originalBorder;
        field.style.background = originalBackground;
    }, 1500);

    return true;
}

// Helper function for delay
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Find field by placeholder within specific container
function findFieldInContainerByPlaceholder(container, placeholderText) {
    const inputs = container.querySelectorAll('input, select, textarea');

    for (let input of inputs) {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder && placeholder.toLowerCase().includes(placeholderText.toLowerCase())) {
            return input;
        }
    }

    return null;
}

// Find field by placeholder text (returns first match)
function findFieldByPlaceholder(placeholderTexts) {
    if (typeof placeholderTexts === 'string') {
        placeholderTexts = [placeholderTexts];
    }

    for (let placeholderText of placeholderTexts) {
        const allInputs = document.querySelectorAll('input, select, textarea');

        for (let input of allInputs) {
            const placeholder = input.getAttribute('placeholder');
            if (placeholder && placeholder.toLowerCase().includes(placeholderText.toLowerCase())) {
                console.log(`[Auto Fill] Found by placeholder: "${placeholderText}"`);
                return input;
            }
        }
    }
    return null;
}

// Find field by name, id, or class
function findField(possibleNames) {
    for (let name of possibleNames) {
        // Try by name
        let field = document.querySelector(`input[name="${name}"]`);
        if (field) return field;

        // Try by id
        field = document.querySelector(`input[id="${name}"]`);
        if (field) return field;

        // Try by class
        field = document.querySelector(`input.${name}`);
        if (field) return field;

        // Try select elements
        field = document.querySelector(`select[name="${name}"]`);
        if (field) return field;

        field = document.querySelector(`select[id="${name}"]`);
        if (field) return field;

        // Try textarea
        field = document.querySelector(`textarea[name="${name}"]`);
        if (field) return field;

        field = document.querySelector(`textarea[id="${name}"]`);
        if (field) return field;
    }
    return null;
}

// Find field by associated label text
function findFieldByLabel(searchText) {
    console.log(`[Auto Fill] Searching for label: "${searchText}"`);

    const labels = document.querySelectorAll('label');

    for (let label of labels) {
        const labelText = label.textContent.trim();

        if (labelText.toLowerCase().includes(searchText.toLowerCase())) {
            console.log(`[Auto Fill] Found label: "${labelText}"`);

            // Method 1: Try 'for' attribute
            const forAttr = label.getAttribute('for');
            if (forAttr) {
                const input = document.getElementById(forAttr);
                if (input) {
                    console.log(`[Auto Fill] Found input via 'for' attribute`);
                    return input;
                }
            }

            // Method 2: Input inside label
            const inputInside = label.querySelector('input, select, textarea');
            if (inputInside) {
                console.log(`[Auto Fill] Found input inside label`);
                return inputInside;
            }

            // Method 3: Find input in form-group
            let formGroup = label.closest('.form-group');

            if (formGroup) {
                const inputs = formGroup.querySelectorAll('input:not([type="hidden"]), select, textarea');

                for (let input of inputs) {
                    if (!input.closest('label')) {
                        console.log(`[Auto Fill] Found input in form-group`);
                        return input;
                    }
                }

                if (inputs.length > 0) {
                    return inputs[0];
                }
            }

            // Method 4: Next sibling
            let nextElement = label.nextElementSibling;
            while (nextElement) {
                if (nextElement.tagName === 'INPUT' ||
                    nextElement.tagName === 'SELECT' ||
                    nextElement.tagName === 'TEXTAREA') {
                    console.log(`[Auto Fill] Found input as next sibling`);
                    return nextElement;
                }

                const inputNested = nextElement.querySelector('input, select, textarea');
                if (inputNested) {
                    console.log(`[Auto Fill] Found input nested in next element`);
                    return inputNested;
                }

                nextElement = nextElement.nextElementSibling;
            }
        }
    }

    console.log(`[Auto Fill] No input found for label: "${searchText}"`);
    return null;
}

// Find field within a specific container (fieldset) by label text
function findFieldInContainer(container, labelTexts) {
    for (let searchText of labelTexts) {
        const labels = container.querySelectorAll('label');

        for (let label of labels) {
            const labelText = label.textContent.trim();

            if (labelText.toLowerCase().includes(searchText.toLowerCase())) {
                console.log(`[Auto Fill]   Found label: "${labelText}"`);

                // Method 1: Try 'for' attribute
                const forAttr = label.getAttribute('for');
                if (forAttr) {
                    const input = document.getElementById(forAttr);
                    if (input && container.contains(input)) {
                        return input;
                    }
                }

                // Method 2: Input inside label
                const inputInside = label.querySelector('input, select, textarea');
                if (inputInside) {
                    return inputInside;
                }

                // Method 3: Find input in the same form-group within this container
                let formGroup = label.closest('.form-group');

                if (formGroup && container.contains(formGroup)) {
                    // Find input that is NOT inside a label
                    const inputs = formGroup.querySelectorAll('input:not([type="hidden"]), select, textarea');

                    for (let input of inputs) {
                        if (!input.closest('label')) {
                            return input;
                        }
                    }

                    // If no input outside label, return first input
                    if (inputs.length > 0) {
                        return inputs[0];
                    }
                }

                // Method 4: Next sibling
                let nextElement = label.nextElementSibling;
                while (nextElement) {
                    if (nextElement.tagName === 'INPUT' ||
                        nextElement.tagName === 'SELECT' ||
                        nextElement.tagName === 'TEXTAREA') {
                        return nextElement;
                    }

                    const inputNested = nextElement.querySelector('input, select, textarea');
                    if (inputNested) {
                        return inputNested;
                    }

                    nextElement = nextElement.nextElementSibling;
                }
            }
        }
    }

    return null;
}

// Fill field and add highlight animation - ENHANCED FOR FRAMEWORK COMPATIBILITY
function fillAndHighlight(field, value) {
    if (!field) return false;

    console.log(`[Auto Fill] Filling field with value: "${value}"`);

    // Step 1: Focus the field first
    field.focus();

    // Step 2: Set value using Object.getOwnPropertyDescriptor (for React/Vue)
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
    ).set;

    const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
    ).set;

    if (field.tagName === 'TEXTAREA' && nativeTextAreaValueSetter) {
        nativeTextAreaValueSetter.call(field, value);
    } else if (nativeInputValueSetter) {
        nativeInputValueSetter.call(field, value);
    }

    // Also set directly as fallback
    field.value = value;

    // Step 3: Trigger keyboard events (simulating typing)
    field.dispatchEvent(new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        key: value.charAt(value.length - 1)
    }));

    field.dispatchEvent(new KeyboardEvent('keypress', {
        bubbles: true,
        cancelable: true
    }));

    field.dispatchEvent(new KeyboardEvent('keyup', {
        bubbles: true,
        cancelable: true
    }));

    // Step 4: Trigger input events (modern way)
    field.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertText',
        data: value
    }));

    // Step 5: Trigger change event
    field.dispatchEvent(new Event('change', {
        bubbles: true,
        cancelable: true
    }));

    // Step 6: Trigger blur to finalize
    field.dispatchEvent(new Event('blur', {
        bubbles: true
    }));

    // Step 7: Blur the field
    field.blur();

    // Step 8: Additional events for specific frameworks
    // For Vue.js
    field.dispatchEvent(new Event('update:modelValue', { bubbles: true }));

    // For Angular
    field.dispatchEvent(new Event('ngModelChange', { bubbles: true }));

    console.log('[Auto Fill] All events triggered');

    // Add highlight effect
    const originalBorder = field.style.border;
    const originalBackground = field.style.background;

    field.style.border = '2px solid #38ef7d';
    field.style.background = '#d4edda';
    field.style.transition = 'all 0.3s ease';

    setTimeout(() => {
        field.style.border = originalBorder;
        field.style.background = originalBackground;
    }, 1500);

    return true;
}
