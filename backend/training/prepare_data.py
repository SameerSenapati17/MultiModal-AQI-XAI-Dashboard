import os
import zipfile
import numpy as np
import pandas as pd
import cv2
from tqdm import tqdm
from training.config import *

# ---------------------------------------------------
# 🔽 DOWNLOAD DATA (Kaggle API)
# ---------------------------------------------------
def download_kaggle():
    print("⬇️ Downloading datasets...")
    os.system("kaggle datasets download -d abhisheksjha/time-series-air-quality-data-of-india-2010-2023")
    os.system("kaggle datasets download -d adarshrouniyar/air-pollution-image-dataset-from-india-and-nepal")


# ---------------------------------------------------
# 📦 UNZIP FILES
# ---------------------------------------------------
def unzip_files():
    print("📦 Extracting zip files...")
    for file in os.listdir():
        if file.endswith(".zip"):
            try:
                with zipfile.ZipFile(file, 'r') as zip_ref:
                    zip_ref.extractall(DATA_PATH)
            except:
                print(f"⚠️ Skipped: {file}")


# ---------------------------------------------------
# 🖼 LOAD IMAGE DATA (FIXED)
# ---------------------------------------------------
def load_images(image_root_folder):
    images = []
    labels = []

    print(f"📂 Using image folder: {image_root_folder}")

    # 🔥 EXACT CLASS MAP (based on your dataset)
    class_map = {
        "a_good": 0,
        "b_moderate": 1,
        "c_unhealthy_for_sensitive_groups": 2,
        "d_unhealthy": 3,
        "e_very_unhealthy": 4,
        "f_severe": 5
    }

    # 🔍 Navigate EXACT structure
    path = os.path.join(
        image_root_folder,
        "Air Pollution Image Dataset",
        "Combined_Dataset",
        "IND_and_NEP"
    )

    if not os.path.exists(path):
        raise FileNotFoundError(f"❌ Expected folder not found: {path}")

    print("✅ Using dataset path:", path)
    print("📁 Classes:", os.listdir(path))

    # 🔁 Load images
    for class_name in os.listdir(path):
        class_path = os.path.join(path, class_name)

        if not os.path.isdir(class_path):
            continue

        label = class_map.get(class_name.lower().strip(), None)

        if label is None:
            print(f"⚠️ Skipping unknown class: {class_name}")
            continue

        for file in tqdm(os.listdir(class_path), desc=f"Loading {class_name}"):
            img_path = os.path.join(class_path, file)

            try:
                img = cv2.imread(img_path)

                if img is None:
                    continue

                img = cv2.imread(img_path)
                if img is None:
                    continue
                img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))

                # 🔥 CRITICAL CHANGE (float16 + normalization)
                img = img.astype(np.float16) / 255.0
                images.append(img)
                labels.append(label)

            except:
                continue

    return np.array(images, dtype=np.float16), np.array(labels, dtype=np.int32)
# ---------------------------------------------------
# 📊 LOAD ALL TIME SERIES CSV FILES (FIXED)
# ---------------------------------------------------
def load_all_timeseries(data_path, max_samples):
    sequences = []

    print("📊 Loading time-series data (optimized)...")

    for file in os.listdir(data_path):
        if file.endswith(".csv"):
            file_path = os.path.join(data_path, file)

            try:
                df = pd.read_csv(file_path)

                cols = df.columns

                pm25 = [c for c in cols if 'pm2.5' in c.lower()]
                pm10 = [c for c in cols if 'pm10' in c.lower()]
                no2  = [c for c in cols if 'no2' in c.lower()]
                co   = [c for c in cols if 'co' in c.lower()]
                so2  = [c for c in cols if 'so2' in c.lower()]

                if not (pm25 and pm10 and no2 and co and so2):
                    continue

                selected_cols = [pm25[0], pm10[0], no2[0], co[0], so2[0]]
                df = df[selected_cols].dropna()

                for i in range(len(df) - TIME_STEPS):
                    seq = df.iloc[i:i+TIME_STEPS].values
                    sequences.append(seq)

                    # 🔥 STOP EARLY (CRITICAL)
                    if len(sequences) >= max_samples:
                        print(f"✅ Reached limit: {max_samples}")
                        return np.array(sequences, dtype=np.float32)

            except:
                continue

    return np.array(sequences, dtype=np.float32)
# ---------------------------------------------------
# 🧠 MAIN EXECUTION
# ---------------------------------------------------
if __name__ == "__main__":
    os.makedirs(DATA_PATH, exist_ok=True)

    # Step 1: Download
    download_kaggle()

    # Step 2: Extract
    unzip_files()

    # Debug: show structure
    print("\n📂 Folders in data:", os.listdir(DATA_PATH))

    # Step 3: Load Images
    image_folder = os.path.join(DATA_PATH, "Air Pollution Image Dataset")

    if not os.path.exists(image_folder):
        raise FileNotFoundError(f"❌ Image folder not found: {image_folder}")

    images, image_labels = load_images(image_folder)

    print(f"✅ Images loaded: {len(images)}")

    # Step 4: Load Time Series
    timeseries = load_all_timeseries(DATA_PATH, max_samples=len(images))

    print(f"✅ Time-series samples: {len(timeseries)}")

    # Step 5: Align sizes
    min_len = min(len(images), len(timeseries))

    print(f"🔗 Aligning dataset size: {min_len}")

    images = images[:min_len]
    timeseries = timeseries[:min_len]
    labels = image_labels[:min_len]

    # Step 6: One-hot encode labels
    if len(labels) == 0:
        raise ValueError("❌ No labels generated. Check dataset loading.")
    labels = np.eye(NUM_CLASSES)[labels.astype(int)]

    # Step 7: Save processed data
    np.save(f"{DATA_PATH}/X_images.npy", images)
    np.save(f"{DATA_PATH}/X_timeseries.npy", timeseries)
    np.save(f"{DATA_PATH}/y.npy", labels)

    print("\n🎉 DATA PREPARATION COMPLETE")
    print(f"Saved files in: {DATA_PATH}")