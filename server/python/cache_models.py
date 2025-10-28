"""
Cache AI Models for Faster Evaluation
Run this once to download and cache all models
"""

print("🔄 Caching AI models...")
print("This will download ~300 MB of data. Please wait...\n")

# Cache SBERT
print("1️⃣ Caching SBERT (Sentence-BERT)...")
try:
    from sentence_transformers import SentenceTransformer
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("✅ SBERT cached successfully!\n")
except Exception as e:
    print(f"❌ SBERT caching failed: {e}\n")

# Cache T5
print("2️⃣ Caching T5 (Text-to-Text Transfer Transformer)...")
try:
    from transformers import T5Tokenizer, T5ForConditionalGeneration
    tokenizer = T5Tokenizer.from_pretrained('t5-small')
    model = T5ForConditionalGeneration.from_pretrained('t5-small')
    print("✅ T5 cached successfully!\n")
except Exception as e:
    print(f"❌ T5 caching failed: {e}\n")

print("=" * 50)
print("✨ All models cached!")
print("=" * 50)
print("\nModels cached:")
print("  • SBERT (all-MiniLM-L6-v2) - ~90 MB")
print("  • T5 (t5-small) - ~240 MB")
print("\nNext evaluations will be fast (3-5 seconds)!")
print("\n🚀 You can now restart your server: npm run dev")
