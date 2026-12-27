# CocoVision AI – AI-Powered Visual Quality Inspection

**A browser-based AI prototype for visual quality inspection of Areca Leaf Plates and Wood-Pressed Oil Packages.**

🌐 **Live Demo:** https://cocovision-ai-52jm.onrender.com

## 1. Project Overview

CocoVision AI is an AI-powered visual inspection prototype designed to identify products and classify their visible appearance into good and defective categories.

The system uses a webcam or uploaded images to analyse products in real time and provide classification results through a simple web interface.

## 2. Problem Statement

Manual product inspection can be time-consuming and may involve inconsistent visual assessments. CocoVision AI explores how image classification can support the initial visual screening of products.

## 3. Proposed Solution

CocoVision AI integrates an image classification model into a browser-based application. It identifies two product categories:

- Areca Leaf Plates
- Wood-Pressed Oil Packages

The model classifies images into five categories:

| Class | Description |
|---|---|
| Areca_Plate_Good | Good-quality areca leaf plate |
| Areca_Plate_Defect | Visually defective areca leaf plate |
| Oil_Package_Good | Good-quality oil package |
| Oil_Package_Defect | Visually defective oil package |
| Background_Empty | No target product detected |

## 4. Key Features

- Live webcam-based product classification
- Image upload for additional inspection
- AI prediction and confidence display
- PASS, DEFECT, REVIEW and NO PRODUCT results
- Total inspection statistics
- Inspection history
- CSV export of inspection records
- Browser-based interface

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Webpage structure |
| CSS | Styling and responsive design |
| JavaScript | Application functionality |
| Teachable Machine | Image classification model training |
| TensorFlow.js | Running the AI model in the browser |
| GitHub | Source code hosting |
| Render | Website deployment |

## 6. How It Works

1. The user opens the CocoVision AI website.
2. The user starts the webcam or uploads an image.
3. The image is processed by the trained image classification model.
4. The model predicts the product category.
5. The website displays the prediction and confidence score.
6. The user can capture and save an inspection record.
7. Inspection history can be exported as a CSV file.

**Workflow:**

Product Image → Image Classification Model → Prediction → Quality Category → Inspection History

## 7. Deployment

The project is deployed as a static website using GitHub and Render.

**Live Application:** https://cocovision-ai-52jm.onrender.com

## 8. Limitations

- This is an educational prototype and has not been industrially validated.
- Predictions depend on the quality and diversity of training images.
- Image classification does not locate the exact position of a defect.
- Hidden defects and actual oil leakage cannot be reliably confirmed from an image alone.
- Confidence scores should not be treated as guaranteed prediction accuracy.
- Manual inspection is still required for final quality decisions.

## 9. Future Enhancements

- Expand the dataset with more real-world product images.
- Improve classification performance under different lighting conditions.
- Explore object detection for defect localization.
- Add more product categories.
- Integrate a database for long-term inspection records.
- Evaluate the model using independent test data.

## 10. Developer

Developed independently .

**Project:** CocoVision AI  
**Domain:** Artificial Intelligence (AI)  
**Application:** Visual Quality Inspection

---

*Note: CocoVision AI is a prototype intended to demonstrate the application of AI in visual product inspection. It is not a certified industrial quality-control system.*
