# test_ocr.py
import asyncio
from app.services.ocr.paddle_ocr_adapter import recognize_document


async def main():
    print('🔄 Начинаю распознавание...')
    result = await recognize_document('/tmp/test_sts.jpg')

    raw = result['raw_text']
    print(f'✅ RAW TEXT ({len(raw)} симв.): {raw[:200]}...')
    print(f'VIN: {result["vin"]}')
    print(f'Brand: {result["brand"]}')


if __name__ == '__main__':
    asyncio.run(main())