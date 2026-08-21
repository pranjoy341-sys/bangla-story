const { Client, Databases, ID } = Appwrite;

// Appwrite Configuration
const client = new Client()
    .setEndpoint('https://sgp.cloud.appwrite.io/v1')
    .setProject('6a808fd00022524ee684');

const databases = new Databases(client);

const DATABASE_ID = '6a8091300028051873a9';
const COLLECTION_ID = 'posts';

// GitHub Configuration
const GITHUB_TOKEN = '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';
const GITHUB_USERNAME = 'pranjoy341-sys';
const GITHUB_REPO = 'bangla-story';

function showTab(tabName) {
    document.getElementById('stories-tab').style.display = tabName === 'stories' ? 'block' : 'none';
    document.getElementById('settings-tab').style.display = tabName === 'settings' ? 'block' : 'none';
}

async function saveStory() {
    const title = document.getElementById('story-title').value;
    const content = document.getElementById('story-content').value;
    const imageFile = document.getElementById('story-image').files[0];
    const statusMsg = document.getElementById('status-msg');
    const saveBtn = document.getElementById('save-btn');

    if (!title || !content || !imageFile) {
        statusMsg.innerHTML = "<span class='error'>সবগুলো ঘর পূরণ করুন</span>";
        return;
    }

    saveBtn.disabled = true;
    statusMsg.innerHTML = "<span style='color: #81C784'>প্রক্রিয়া শুরু হচ্ছে...</span>";

    try {
        // 1. Read Image
        const reader = new FileReader();
        const base64Image = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = () => reject(new Error("ফাইল পড়তে সমস্যা হয়েছে"));
            reader.readAsDataURL(imageFile);
        });

        const fileName = `img_${Date.now()}.jpg`;
        const path = `uploads/${fileName}`;

        // 2. Upload to GitHub
        statusMsg.innerHTML = "<span style='color: #81C784'>GitHub-এ ছবি আপলোড হচ্ছে...</span>";
        const ghResponse = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/contents/${path}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${GITHUB_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: `Add story image: ${fileName}`,
                content: base64Image
            })
        });

        if (!ghResponse.ok) {
            const errBody = await ghResponse.json();
            throw new Error("GitHub: " + (errBody.message || "Upload failed"));
        }

        const imageUrl = `https://cdn.statically.io/gh/${GITHUB_USERNAME}/${GITHUB_REPO}/main/${path}`;

        // 3. Save to Appwrite
        statusMsg.innerHTML = "<span style='color: #81C784'>Appwrite-এ তথ্য সেভ হচ্ছে...</span>";
        await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
            title: title,
            content: content,
            imageUrl: imageUrl,
            data: new Date().toLocaleDateString('bn-BD')
        });

        statusMsg.innerHTML = "<span style='color: #00C853; font-weight: bold;'>✅ গল্পটি সফলভাবে পাবলিশ হয়েছে!</span>";

        // Clear inputs
        document.getElementById('story-title').value = '';
        document.getElementById('story-content').value = '';
        document.getElementById('story-image').value = '';

    } catch (error) {
        console.error("Error Detail:", error);
        statusMsg.innerHTML = "<span class='error'>❌ ভুল: " + error.message + "</span>";
    } finally {
        saveBtn.disabled = false;
    }
}

async function saveSettings() {
    alert("Settings saved!");
}
